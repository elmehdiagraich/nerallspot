from __future__ import annotations

import json
import os
import re
import secrets
import sqlite3
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, Header, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"
SCHEMA_FILE = BASE_DIR / "db" / "schema.sql"


def load_env_file(path: Path) -> None:
    if not path.is_file():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


load_env_file(ENV_FILE)

PORT = int(os.getenv("PORT", "8000"))
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
USE_POSTGRES = DATABASE_URL.startswith(("postgres://", "postgresql://"))

if USE_POSTGRES:
    import psycopg2
    from psycopg2.extras import RealDictCursor

DB_PATH = Path(os.getenv("DB_PATH", "./nerallspot.db"))
if not DB_PATH.is_absolute():
    DB_PATH = (BASE_DIR / DB_PATH).resolve()

ALLOWED_ORIGIN = os.getenv("ALLOWED_ORIGIN", "http://127.0.0.1:5500").rstrip("/")
ADMIN_KEY = os.getenv("ADMIN_KEY", "")

DEV_ORIGINS = [
    ALLOWED_ORIGIN,
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://127.0.0.1:8000",
    "http://localhost:8000",
    "http://127.0.0.1:5173",
    "http://localhost:5173",
]
CORS_ORIGINS = list(dict.fromkeys(origin for origin in DEV_ORIGINS if origin))


def get_pg_connection():
    dsn = DATABASE_URL
    if dsn.startswith("postgres://"):
        dsn = "postgresql://" + dsn[len("postgres://") :]
    if "sslmode=" not in dsn:
        sep = "&" if "?" in dsn else "?"
        dsn = f"{dsn}{sep}sslmode=require"
    return psycopg2.connect(dsn, cursor_factory=RealDictCursor)


def get_sqlite_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db() -> None:
    if USE_POSTGRES:
        return
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    if not SCHEMA_FILE.is_file():
        raise FileNotFoundError(f"Schema file not found: {SCHEMA_FILE}")
    schema_sql = SCHEMA_FILE.read_text(encoding="utf-8")
    with get_sqlite_connection() as conn:
        conn.executescript(schema_sql)
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS subscribers (
              id TEXT PRIMARY KEY,
              email TEXT NOT NULL UNIQUE,
              lang TEXT NOT NULL DEFAULT 'en',
              created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
            )
            """
        )
        conn.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(title="NerallSPOT API", version="1.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

EMAIL_REGEX = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
MOROCCO_PHONE_REGEX = re.compile(r"^(\+212|00212|0)[5-7]\d{8}$")


class OrderItemInput(BaseModel):
    product_id: str = Field(..., min_length=1)
    qty: int = Field(..., ge=1, le=50)

    @field_validator("product_id")
    @classmethod
    def strip_product_id(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("product_id cannot be empty.")
        return cleaned


class OrderCreateRequest(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    city: str = Field(..., min_length=2, max_length=80)
    contact: str = Field(..., min_length=6, max_length=120)
    note: str = Field(default="", max_length=300)
    items: list[OrderItemInput] = Field(..., min_length=1)

    @field_validator("customer_name", "city", "note")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip()

    @field_validator("contact")
    @classmethod
    def validate_contact(cls, value: str) -> str:
        cleaned = value.strip()
        phone_digits = re.sub(r"[\s\-().]", "", cleaned)
        if not (EMAIL_REGEX.match(cleaned) or MOROCCO_PHONE_REGEX.match(phone_digits)):
            raise ValueError(
                "Enter a valid Moroccan phone number (+212 / 06 / 07) or email address."
            )
        return cleaned


class SubscribeRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=160)
    lang: Literal["en", "fr"] = Field(default="en")

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if not EMAIL_REGEX.match(cleaned):
            raise ValueError("Enter a valid email address.")
        return cleaned


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "db": "postgres" if USE_POSTGRES else "sqlite"}


@app.get("/api/products")
def list_products(
    category: Literal["all", "tees", "wall-art"] = Query(default="all"),
    sort: Literal["featured", "price-asc", "price-desc"] = Query(default="featured"),
) -> list[dict]:
    order_clause = {
        "featured": "created_at DESC, id ASC",
        "price-asc": "price_mad ASC, title ASC",
        "price-desc": "price_mad DESC, title ASC",
    }[sort]

    ph = "%s" if USE_POSTGRES else "?"
    params: list[str] = []
    where_clause = ""
    if category != "all":
        where_clause = f"WHERE category = {ph}"
        params.append(category)

    sql = f"""
        SELECT id, slug, title, category, description, price_mad, stock_qty, image_url, image_back_url, created_at
        FROM products
        {where_clause}
        ORDER BY {order_clause}
    """

    if USE_POSTGRES:
        conn = get_pg_connection()
        try:
            with conn.cursor() as cur:
                cur.execute(sql, params)
                return [dict(row) for row in cur.fetchall()]
        finally:
            conn.close()

    with get_sqlite_connection() as conn:
        rows = conn.execute(sql, params).fetchall()
        return [dict(row) for row in rows]


@app.post("/api/subscribe", status_code=status.HTTP_201_CREATED)
def subscribe_email(payload: SubscribeRequest) -> dict:
    sub_id = f"SUB-{uuid.uuid4().hex[:8].upper()}"

    if USE_POSTGRES:
        conn = get_pg_connection()
        try:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO subscribers (id, email, lang)
                    VALUES (%s, %s, %s)
                    ON CONFLICT (email) DO NOTHING
                    """,
                    (sub_id, payload.email, payload.lang),
                )
                created = cur.rowcount > 0
            conn.commit()
        finally:
            conn.close()
    else:
        with get_sqlite_connection() as conn:
            cur = conn.execute(
                """
                INSERT OR IGNORE INTO subscribers (id, email, lang)
                VALUES (?, ?, ?)
                """,
                (sub_id, payload.email, payload.lang),
            )
            created = cur.rowcount > 0
            conn.commit()

    return {
        "email": payload.email,
        "already_subscribed": not created,
        "status": "subscribed",
    }


@app.get("/api/subscribers")
def list_subscribers(x_admin_key: str = Header(default="")) -> list[dict]:
    if not ADMIN_KEY or not secrets.compare_digest(x_admin_key, ADMIN_KEY):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing admin key.",
        )

    sql = """
        SELECT id, email, lang, created_at
        FROM subscribers
        ORDER BY created_at DESC
    """

    if USE_POSTGRES:
        conn = get_pg_connection()
        try:
            with conn.cursor() as cur:
                cur.execute(sql)
                return [dict(row) for row in cur.fetchall()]
        finally:
            conn.close()

    with get_sqlite_connection() as conn:
        rows = conn.execute(sql).fetchall()
        return [dict(row) for row in rows]


@app.post("/api/orders", status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreateRequest) -> dict:
    requested_qty: dict[str, int] = {}
    for item in payload.items:
        requested_qty[item.product_id] = requested_qty.get(item.product_id, 0) + item.qty

    product_ids = list(requested_qty.keys())
    ph = "%s" if USE_POSTGRES else "?"
    placeholders = ", ".join(ph for _ in product_ids)
    select_sql = f"SELECT id, title, price_mad, stock_qty FROM products WHERE id IN ({placeholders})"
    insert_sql = f"""
        INSERT INTO orders (id, customer_name, city, contact, note, items_json, total_mad, status)
        VALUES ({ph}, {ph}, {ph}, {ph}, {ph}, {ph}, {ph}, 'pending')
    """

    def build_order(rows: list[dict]) -> tuple[str, list[dict], int]:
        products_by_id = {row["id"]: dict(row) for row in rows}
        missing = [pid for pid in product_ids if pid not in products_by_id]
        if missing:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Unknown product ID(s): {', '.join(missing)}",
            )

        line_items: list[dict] = []
        total_mad = 0
        for pid, qty in requested_qty.items():
            product = products_by_id[pid]
            if product["stock_qty"] < qty:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"Insufficient stock for {product['title']}.",
                )
            unit_price = int(product["price_mad"])
            line_total = unit_price * qty
            total_mad += line_total
            line_items.append(
                {
                    "product_id": pid,
                    "title": product["title"],
                    "qty": qty,
                    "unit_price_mad": unit_price,
                    "line_total_mad": line_total,
                }
            )
        order_id = f"NS-{uuid.uuid4().hex[:8].upper()}"
        return order_id, line_items, total_mad

    if USE_POSTGRES:
        conn = get_pg_connection()
        try:
            with conn.cursor() as cur:
                cur.execute(select_sql, product_ids)
                order_id, line_items, total_mad = build_order(cur.fetchall())
                cur.execute(
                    insert_sql,
                    (
                        order_id,
                        payload.customer_name,
                        payload.city,
                        payload.contact,
                        payload.note,
                        json.dumps(line_items, ensure_ascii=False),
                        total_mad,
                    ),
                )
            conn.commit()
        finally:
            conn.close()
    else:
        with get_sqlite_connection() as conn:
            rows = [dict(r) for r in conn.execute(select_sql, product_ids).fetchall()]
            order_id, line_items, total_mad = build_order(rows)
            conn.execute(
                insert_sql,
                (
                    order_id,
                    payload.customer_name,
                    payload.city,
                    payload.contact,
                    payload.note,
                    json.dumps(line_items, ensure_ascii=False),
                    total_mad,
                ),
            )
            conn.commit()

    return {
        "order_id": order_id,
        "status": "pending",
        "currency": "MAD",
        "total_mad": total_mad,
        "items": line_items,
    }


@app.get("/api/orders")
def list_orders(x_admin_key: str = Header(default="")) -> list[dict]:
    if not ADMIN_KEY or not secrets.compare_digest(x_admin_key, ADMIN_KEY):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing admin key.",
        )

    sql = """
        SELECT id, customer_name, city, contact, note, items_json, total_mad, status, created_at
        FROM orders
        ORDER BY created_at DESC
    """

    if USE_POSTGRES:
        conn = get_pg_connection()
        try:
            with conn.cursor() as cur:
                cur.execute(sql)
                rows = [dict(row) for row in cur.fetchall()]
        finally:
            conn.close()
    else:
        with get_sqlite_connection() as conn:
            rows = [dict(row) for row in conn.execute(sql).fetchall()]

    results = []
    for item in rows:
        item["items"] = json.loads(item.pop("items_json"))
        results.append(item)
    return results


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=PORT, reload=True)