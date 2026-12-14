"""FastAPI service for the Amazon Clone frontend.

Supabase Auth owns credentials and sessions. This API validates a caller's
Supabase access token, then sends the same token to PostgREST so database RLS
policies continue to apply to the signed-in user.
"""

from __future__ import annotations

import os
import asyncio
import json as json_lib
from datetime import datetime, timedelta, timezone
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from typing import Any, Literal
from uuid import UUID

from fastapi import Depends, FastAPI, Header, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, HttpUrl


def _load_env_file() -> None:
    """Load simple KEY=value entries from the local .env without a dependency."""
    env_file = os.path.join(os.path.dirname(__file__), ".env")
    if not os.path.isfile(env_file):
        return
    with open(env_file, encoding="utf-8") as file:
        for line in file:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


_load_env_file()


def _env_list(name: str, default: str) -> list[str]:
    return [value.strip() for value in os.getenv(name, default).split(",") if value.strip()]


SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "")
FRONTEND_ORIGINS = _env_list("FRONTEND_ORIGINS", "http://localhost:5173")
API_PREFIX = "/api/v1"


app = FastAPI(
    title="Amazon Clone API",
    description="Product browsing, customer cart, and seller endpoints.",
    version="0.1.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)


class CartItemInput(BaseModel):
    product_id: UUID
    quantity: int = Field(default=1, ge=1, le=50)


class QuantityInput(BaseModel):
    quantity: int = Field(ge=1, le=50)


class SellerProfileInput(BaseModel):
    store_name: str = Field(min_length=2, max_length=120)
    business_email: str = Field(min_length=3, max_length=254)


class ProductInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    title: str = Field(min_length=2, max_length=200)
    slug: str = Field(min_length=2, max_length=220, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    category_id: UUID
    description: str = Field(default="", max_length=10000)
    price: float = Field(ge=0)
    currency: str = Field(default="INR", min_length=3, max_length=3)
    stock: int = Field(default=0, ge=0)
    image_url: HttpUrl | None = None
    status: str = Field(default="draft", pattern=r"^(draft|active|archived)$")


class ShippingAddressInput(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    address_line: str = Field(min_length=1, max_length=300)
    city: str = Field(min_length=1, max_length=100)
    state: str = Field(min_length=1, max_length=100)
    postal_code: str = Field(min_length=3, max_length=20)
    phone: str = Field(min_length=6, max_length=30)


class CheckoutInput(BaseModel):
    shipping_address: ShippingAddressInput
    payment_method: Literal["cash_on_delivery", "demo_card"] = "cash_on_delivery"


def _ensure_configured() -> None:
    if not SUPABASE_URL or not SUPABASE_PUBLISHABLE_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Supabase is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.",
        )


def _headers(access_token: str | None = None, *, prefer: str | None = None) -> dict[str, str]:
    _ensure_configured()
    headers = {
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Authorization": f"Bearer {access_token or SUPABASE_PUBLISHABLE_KEY}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer
    return headers


async def _supabase_request(
    method: str,
    resource: str,
    *,
    token: str | None = None,
    params: dict[str, Any] | None = None,
    json: Any = None,
    prefer: str | None = None,
) -> Any:
    _ensure_configured()
    url = f"{SUPABASE_URL}{resource}"
    if params:
        url = f"{url}?{urlencode(params, doseq=True)}"
    headers = _headers(token, prefer=prefer)
    body = None if json is None else json_lib.dumps(json).encode("utf-8")
    request = Request(url, data=body, headers=headers, method=method)

    def send() -> tuple[int, bytes]:
        try:
            with urlopen(request, timeout=15) as response:
                return response.status, response.read()
        except HTTPError as exc:
            return exc.code, exc.read()

    try:
        response_status, response_body = await asyncio.to_thread(send)
    except (URLError, TimeoutError, OSError) as exc:
        raise HTTPException(status_code=502, detail="Could not reach Supabase.") from exc
    if response_status >= 400:
        try:
            payload = json_lib.loads(response_body)
            message = payload.get("message") or payload.get("msg") or payload.get("error_description")
        except (ValueError, AttributeError):
            message = None
        raise HTTPException(status_code=response_status, detail=message or "Supabase request failed.")
    if response_status == 204 or not response_body:
        return None
    return json_lib.loads(response_body)


async def current_user(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Sign in to continue.")
    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Sign in to continue.")
    user = await _supabase_request("GET", "/auth/v1/user", token=token)
    if not user or not user.get("id"):
        raise HTTPException(status_code=401, detail="Invalid Supabase access token.")
    return {"id": user["id"], "email": user.get("email"), "token": token}


@app.get("/health", tags=["system"])
async def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "supabase_configured": bool(SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY),
    }


@app.get("/", tags=["system"])
async def service_info() -> dict[str, str]:
    """Give visitors a useful landing response instead of FastAPI's 404."""
    return {
        "name": "Amazon Clone API",
        "status": "ok",
        "docs": "/docs",
        "health": "/health",
    }


@app.get(f"{API_PREFIX}/categories", tags=["catalog"])
async def list_categories() -> list[dict[str, Any]]:
    return await _supabase_request(
        "GET", "/rest/v1/categories", params={"select": "id,name,slug", "is_active": "eq.true", "order": "name"}
    )


@app.get(f"{API_PREFIX}/products", tags=["catalog"])
async def search_products(
    q: str | None = Query(default=None, max_length=200),
    category: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=24, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> dict[str, Any]:
    rows = await _supabase_request(
        "POST",
        "/rest/v1/rpc/search_products",
        json={"p_search": q, "p_category_slug": category, "p_limit": limit, "p_offset": offset},
    )
    rows = rows or []
    return {"items": rows, "total": rows[0]["total_count"] if rows else 0, "limit": limit, "offset": offset}


@app.get(f"{API_PREFIX}/products/{{product_id}}", tags=["catalog"])
async def get_product(product_id: UUID) -> dict[str, Any]:
    rows = await _supabase_request(
        "GET",
        "/rest/v1/products",
        params={
            "select": "id,seller_id,category_id,title,slug,description,price,currency,stock,image_url,status,created_at,categories(name,slug)",
            "id": f"eq.{product_id}",
            "status": "eq.active",
            "limit": "1",
        },
    )
    if not rows:
        raise HTTPException(status_code=404, detail="Product not found.")
    return rows[0]


@app.get(f"{API_PREFIX}/cart", tags=["cart"])
async def get_cart(user: dict[str, Any] = Depends(current_user)) -> list[dict[str, Any]]:
    return await _supabase_request(
        "GET",
        "/rest/v1/cart_items",
        token=user["token"],
        params={"select": "product_id,quantity,updated_at,products(id,title,slug,price,currency,stock,image_url,status)", "order": "updated_at.desc"},
    )


@app.post(f"{API_PREFIX}/cart/items", tags=["cart"], status_code=201)
async def add_cart_item(body: CartItemInput, user: dict[str, Any] = Depends(current_user)) -> Any:
    result = await _supabase_request(
        "POST", "/rest/v1/rpc/add_to_cart", token=user["token"], json={"p_product_id": str(body.product_id), "p_quantity": body.quantity}
    )
    return result[0] if isinstance(result, list) and result else result


@app.patch(f"{API_PREFIX}/cart/items/{{product_id}}", tags=["cart"])
async def set_cart_quantity(
    product_id: UUID, body: QuantityInput, user: dict[str, Any] = Depends(current_user)
) -> Any:
    rows = await _supabase_request(
        "POST", "/rest/v1/rpc/set_cart_quantity", token=user["token"],
        json={"p_product_id": str(product_id), "p_quantity": body.quantity},
    )
    if not rows:
        raise HTTPException(status_code=404, detail="Cart item not found.")
    return rows[0]


@app.delete(f"{API_PREFIX}/cart/items/{{product_id}}", tags=["cart"], status_code=204)
async def remove_cart_item(product_id: UUID, user: dict[str, Any] = Depends(current_user)) -> None:
    await _supabase_request(
        "DELETE", "/rest/v1/cart_items", token=user["token"],
        params={"user_id": f"eq.{user['id']}", "product_id": f"eq.{product_id}"},
    )


@app.post(f"{API_PREFIX}/orders/checkout", tags=["orders"], status_code=201)
async def checkout(body: CheckoutInput, user: dict[str, Any] = Depends(current_user)) -> dict[str, Any]:
    result = await _supabase_request(
        "POST", "/rest/v1/rpc/checkout_cart", token=user["token"],
        json={
            "p_shipping_address": body.shipping_address.model_dump(),
            "p_payment_method": body.payment_method,
        },
    )
    return result


@app.get(f"{API_PREFIX}/orders", tags=["orders"])
async def list_customer_orders(user: dict[str, Any] = Depends(current_user)) -> list[dict[str, Any]]:
    return await _supabase_request(
        "GET", "/rest/v1/orders", token=user["token"],
        params={
            "select": "id,status,subtotal,currency,payment_method,payment_status,shipping_address,created_at,order_items(id,product_id,product_title,unit_price,quantity,line_total,currency)",
            "buyer_id": f"eq.{user['id']}",
            "order": "created_at.desc",
        },
    )


@app.put(f"{API_PREFIX}/seller/profile", tags=["seller"])
async def save_seller_profile(
    body: SellerProfileInput, user: dict[str, Any] = Depends(current_user)
) -> Any:
    rows = await _supabase_request(
        "POST", "/rest/v1/seller_profiles", token=user["token"],
        params={"on_conflict": "user_id", "select": "user_id,store_name,business_email,status,created_at"},
        json={"user_id": user["id"], "store_name": body.store_name, "business_email": body.business_email},
        prefer="resolution=merge-duplicates,return=representation",
    )
    return rows[0] if rows else None


@app.get(f"{API_PREFIX}/seller/profile", tags=["seller"])
async def get_seller_profile(user: dict[str, Any] = Depends(current_user)) -> Any:
    rows = await _supabase_request(
        "GET", "/rest/v1/seller_profiles", token=user["token"],
        params={"select": "user_id,store_name,business_email,status,created_at", "user_id": f"eq.{user['id']}", "limit": "1"},
    )
    if not rows:
        raise HTTPException(status_code=404, detail="Seller profile not found.")
    return rows[0]


@app.get(f"{API_PREFIX}/seller/products", tags=["seller"])
async def list_seller_products(user: dict[str, Any] = Depends(current_user)) -> list[dict[str, Any]]:
    return await _supabase_request(
        "GET", "/rest/v1/products", token=user["token"],
        params={"select": "id,title,slug,category_id,description,price,currency,stock,image_url,status,created_at", "seller_id": f"eq.{user['id']}", "order": "created_at.desc"},
    )


@app.post(f"{API_PREFIX}/seller/demo-products", tags=["seller"])
async def seed_seller_demo_products(user: dict[str, Any] = Depends(current_user)) -> dict[str, Any]:
    """Add a small searchable demo catalog to the signed-in seller's own store."""
    profiles = await _supabase_request(
        "GET", "/rest/v1/seller_profiles", token=user["token"],
        params={"select": "user_id,status", "user_id": f"eq.{user['id']}", "limit": "1"},
    )
    if not profiles or profiles[0]["status"] != "active":
        raise HTTPException(status_code=403, detail="Create an active seller profile before adding demo products.")

    current = await _supabase_request(
        "GET", "/rest/v1/products", token=user["token"],
        params={"select": "id", "seller_id": f"eq.{user['id']}", "limit": "1"},
    )
    if current:
        return {"created": 0, "message": "This seller already has products; no demo items were added."}

    categories = await _supabase_request(
        "GET", "/rest/v1/categories", token=user["token"],
        params={"select": "id,slug", "is_active": "eq.true"},
    )
    category_ids = {category["slug"]: category["id"] for category in categories or []}
    samples = [
        ("curtain-panel-set", "Blackout curtain panels for living room and bedroom", "home-kitchen", "A practical window dressing option for living rooms and bedrooms.", 1299, 18),
        ("mens-grooming-kit", "Personal grooming kit with trimmer and daily care essentials", "beauty-personal-care", "Daily personal care essentials for an at-home grooming routine.", 899, 24),
        ("compact-writing-desk", "Compact writing desk for a home office", "home-kitchen", "A compact desk for study, reading, or a small home office.", 5499, 8),
        ("galaxy-smartphone", "Samsung Galaxy smartphone with S Pen", "electronics", "A Galaxy smartphone with a large display and integrated S Pen.", 109999, 6),
        ("makeup-set", "Everyday makeup and cosmetics starter set", "beauty-personal-care", "A selection of cosmetics for everyday makeup looks.", 749, 30),
        ("pet-companion-essentials", "Everyday essentials for dogs and cats", "pet-supplies", "Useful everyday care essentials for dog and cat households.", 599, 20),
        ("kids-play-set", "Colorful airplane and car toy set for kids", "toys-games", "A bright vehicle play set for imaginative play.", 499, 25),
        ("womens-fashion-edit", "Women’s clothing and accessories collection", "apparel", "A curated assortment of clothing and accessories for everyday styling.", 1699, 14),
    ]
    missing = sorted({category_slug for _, _, category_slug, _, _, _ in samples} - category_ids.keys())
    if missing:
        raise HTTPException(status_code=500, detail="The required product categories are missing from Supabase.")

    seller_prefix = f"demo-{user['id'][:8]}-"
    rows = [
        {
            "seller_id": user["id"],
            "category_id": category_ids[category_slug],
            "title": title,
            "slug": f"{seller_prefix}{slug}",
            "description": description,
            "price": price,
            "currency": "INR",
            "stock": stock,
            "status": "active",
        }
        for slug, title, category_slug, description, price, stock in samples
    ]
    created = await _supabase_request(
        "POST", "/rest/v1/products", token=user["token"], params={"select": "id,slug,title"},
        json=rows, prefer="return=representation",
    )
    return {"created": len(created or []), "products": created or []}


@app.post(f"{API_PREFIX}/seller/products", tags=["seller"], status_code=201)
async def create_seller_product(body: ProductInput, user: dict[str, Any] = Depends(current_user)) -> Any:
    rows = await _supabase_request(
        "POST", "/rest/v1/products", token=user["token"], params={"select": "*"},
        json={**body.model_dump(mode="json"), "seller_id": user["id"]}, prefer="return=representation",
    )
    return rows[0] if rows else None


@app.patch(f"{API_PREFIX}/seller/products/{{product_id}}", tags=["seller"])
async def update_seller_product(
    product_id: UUID, body: ProductInput, user: dict[str, Any] = Depends(current_user)
) -> Any:
    rows = await _supabase_request(
        "PATCH", "/rest/v1/products", token=user["token"],
        params={"id": f"eq.{product_id}", "seller_id": f"eq.{user['id']}", "select": "*"},
        json=body.model_dump(mode="json"), prefer="return=representation",
    )
    if not rows:
        raise HTTPException(status_code=404, detail="Product not found for this seller.")
    return rows[0]


async def _seller_order_summary(token: str, seller_id: str) -> dict[str, Any]:
    lines = await _supabase_request(
        "GET", "/rest/v1/order_items", token=token,
        params={
            "select": "order_id,product_title,quantity,line_total,currency,orders!inner(id,status,created_at,payment_method,payment_status)",
            "seller_id": f"eq.{seller_id}",
            "order": "created_at.desc",
        },
    )
    order_map: dict[str, dict[str, Any]] = {}
    for line in lines or []:
        order = line.get("orders") or {}
        order_id = line.get("order_id")
        if not order_id or not order:
            continue
        summary = order_map.setdefault(order_id, {
            "id": order_id,
            "status": order.get("status", "pending"),
            "payment_method": order.get("payment_method", "cash_on_delivery"),
            "payment_status": order.get("payment_status", "pending"),
            "created_at": order.get("created_at"),
            "total": 0.0,
            "units": 0,
            "products": [],
            "currency": line.get("currency", "INR"),
        })
        summary["total"] += float(line.get("line_total") or 0)
        summary["units"] += int(line.get("quantity") or 0)
        summary["products"].append(line.get("product_title", "Product"))

    orders = sorted(order_map.values(), key=lambda item: item.get("created_at") or "", reverse=True)
    active_orders = [order for order in orders if order["status"] != "cancelled"]
    sales_by_date: dict[str, float] = {}
    for order in active_orders:
        if order.get("created_at"):
            day = order["created_at"][:10]
            sales_by_date[day] = sales_by_date.get(day, 0.0) + order["total"]

    today = datetime.now(timezone.utc).date()
    sales_by_day = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        date_key = day.isoformat()
        sales_by_day.append({
            "date": date_key,
            "day": day.strftime("%a"),
            "sales": round(sales_by_date.get(date_key, 0.0), 2),
        })

    for order in orders:
        order["product_summary"] = ", ".join(order.pop("products"))
        order["total"] = round(order["total"], 2)
    return {
        "order_count": len(active_orders),
        "units_ordered": sum(order["units"] for order in active_orders),
        "total_sales": round(sum(order["total"] for order in active_orders), 2),
        "recent_orders": orders[:10],
        "sales_by_day": sales_by_day,
    }


@app.get(f"{API_PREFIX}/seller/orders", tags=["seller"])
async def list_seller_orders(user: dict[str, Any] = Depends(current_user)) -> list[dict[str, Any]]:
    summary = await _seller_order_summary(user["token"], user["id"])
    return summary["recent_orders"]


@app.get(f"{API_PREFIX}/seller/dashboard", tags=["seller"])
async def seller_dashboard(user: dict[str, Any] = Depends(current_user)) -> dict[str, Any]:
    rows = await _supabase_request(
        "GET", "/rest/v1/products", token=user["token"],
        params={"select": "id,status,stock", "seller_id": f"eq.{user['id']}"},
    )
    products = rows or []
    order_summary = await _seller_order_summary(user["token"], user["id"])
    return {
        "product_count": len(products),
        "active_product_count": sum(item["status"] == "active" for item in products),
        "out_of_stock_count": sum(item["stock"] == 0 for item in products),
        **order_summary,
    }
