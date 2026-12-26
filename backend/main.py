import os
import secrets
import sqlite3
import uuid
from datetime import datetime, timezone
from typing import Any, Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
except ImportError:
    psycopg2 = None
    RealDictCursor = None

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
DB_PATH = os.getenv("DB_PATH", "./nerallspot.db")
ADMIN_KEY = os.getenv("ADMIN_KEY", "")
ALLOWED_ORIGIN = os.getenv("ALLOWED_ORIGIN", "*").strip()

USE_POSTGRES = bool(DATABASE_URL and psycopg2 is not None)

CategoryFilter = Literal["all", "tees", "long-sleeves", "hoodies", "sweatpants", "caps"]
SortOption = Literal["featured", "price_asc", "price_desc", "newest"]

app = FastAPI(title="NerallSPOT API")

origins = [o.strip() for o in ALLOWED_ORIGIN.split(",") if o.strip()]
if "*" not in origins:
    origins.extend(["http://127.0.0.1:5500", "http://localhost:5500"])

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if "*" in origins else origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_conn():
    if USE_POSTGRES:
        return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_sqlite():
    if USE_POSTGRES:
        return
    conn = get_conn()
    try:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                slug TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                category TEXT NOT NULL CHECK (category IN ('tees', 'long-sleeves', 'hoodies', 'sweatpants', 'caps')),
                price_mad INTEGER NOT NULL,
                stock INTEGER NOT NULL DEFAULT 0,
                description TEXT DEFAULT '',
                image_url TEXT DEFAULT '',
                image_back_url TEXT DEFAULT '',
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                customer_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                city TEXT NOT NULL,
                address TEXT NOT NULL,
                notes TEXT DEFAULT '',
                items_json TEXT NOT NULL,
                total_mad INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending',
                created_at TEXT
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS subscribers (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                lang TEXT NOT NULL DEFAULT 'en',
                created_at TEXT
            )
            """
        )
        conn.commit()
    finally:
        conn.close()


init_sqlite()


def placeholder() -> str:
    return "%s" if USE_POSTGRES else "?"


def require_admin(x_admin_key: Optional[str] = Header(default=None)):
    if not ADMIN_KEY or not x_admin_key or not secrets.compare_digest(x_admin_key, ADMIN_KEY):
        raise HTTPException(status_code=401, detail="Unauthorized")


class OrderItem(BaseModel):
    product_id: str
    name: str
    price_mad: int = Field(ge=0)
    qty: int = Field(ge=1, le=50)
    size: Optional[str] = None


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=40)
    city: str = Field(min_length=2, max_length=80)
    address: str = Field(min_length=4, max_length=300)
    notes: str = Field(default="", max_length=500)
    items: list[OrderItem] = Field(min_length=1)


class SubscribeCreate(BaseModel):
    email: EmailStr
    lang: Literal["en", "fr"] = "en"


@app.get("/api/health")
def health():
    return {"status": "ok", "db": "postgres" if USE_POSTGRES else "sqlite"}


@app.get("/api/products")
def list_products(
    category: CategoryFilter = Query(default="all"),
    sort: SortOption = Query(default="featured"),
):
    ph = placeholder()
    params: list[Any] = []
    where = ["is_active = TRUE" if USE_POSTGRES else "is_active = 1"]

    if category != "all":
        where.append(f"category = {ph}")
        params.append(category)

    order_map = {
        "featured": "created_at DESC, name ASC",
        "newest": "created_at DESC",
        "price_asc": "price_mad ASC",
        "price_desc": "price_mad DESC",
    }
    sql = f"""
        SELECT id, slug, name, category, price_mad, stock, description,
               image_url, image_back_url, is_active, created_at
        FROM products
        WHERE {' AND '.join(where)}
        ORDER BY {order_map[sort]}
    """

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(sql, tuple(params))
        rows = [dict(r) for r in cur.fetchall()]
        return {"products": rows}
    finally:
        conn.close()


@app.post("/api/orders")
def create_order(payload: OrderCreate):
    import json

    ph = placeholder()
    order_id = f"ORD-{uuid.uuid4().hex[:8].upper()}"
    total = sum(item.price_mad * item.qty for item in payload.items)
    created_at = datetime.now(timezone.utc).isoformat()
    items_json = json.dumps([item.model_dump() for item in payload.items])

    sql = f"""
        INSERT INTO orders (id, customer_name, phone, city, address, notes, items_json, total_mad, status, created_at)
        VALUES ({', '.join([ph] * 10)})
    """
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(
            sql,
            (
                order_id,
                payload.customer_name.strip(),
                payload.phone.strip(),
                payload.city.strip(),
                payload.address.strip(),
                payload.notes.strip(),
                items_json,
                total,
                "pending",
                created_at,
            ),
        )
        conn.commit()
        return {"id": order_id, "total_mad": total, "status": "pending"}
    finally:
        conn.close()


@app.get("/api/orders", dependencies=[Depends(require_admin)])
def list_orders():
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT * FROM orders ORDER BY created_at DESC LIMIT 200")
        return {"orders": [dict(r) for r in cur.fetchall()]}
    finally:
        conn.close()


@app.post("/api/subscribe")
def subscribe(payload: SubscribeCreate):
    ph = placeholder()
    email = payload.email.lower().strip()
    sub_id = f"SUB-{uuid.uuid4().hex[:10].upper()}"
    created_at = datetime.now(timezone.utc).isoformat()

    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute(f"SELECT id FROM subscribers WHERE email = {ph}", (email,))
        if cur.fetchone():
            return {"status": "exists", "message": "Already subscribed"}

        cur.execute(
            f"INSERT INTO subscribers (id, email, lang, created_at) VALUES ({ph}, {ph}, {ph}, {ph})",
            (sub_id, email, payload.lang, created_at),
        )
        conn.commit()
        return {"status": "ok", "id": sub_id}
    finally:
        conn.close()


@app.get("/api/subscribers", dependencies=[Depends(require_admin)])
def list_subscribers():
    conn = get_conn()
    try:
        cur = conn.cursor()
        cur.execute("SELECT id, email, lang, created_at FROM subscribers ORDER BY created_at DESC LIMIT 1000")
        return {"subscribers": [dict(r) for r in cur.fetchall()]}
    finally:
        conn.close()