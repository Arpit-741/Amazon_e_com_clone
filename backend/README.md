# Amazon Clone API

FastAPI service for the React frontend. Supabase Auth manages sign-in and sign-up; the API verifies each Supabase access token and forwards it to Supabase PostgREST. That keeps database row-level security active for each user. Supabase calls use Python's built-in HTTP client, so the app needs no extra HTTP or `.env` packages.

## Local setup

From this `backend` directory:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --reload
```

Open `http://127.0.0.1:8000/docs` for interactive API documentation and `http://127.0.0.1:8000/health` for service status. Before Supabase is configured, health works and data endpoints return HTTP 503.

## Supabase setup (pending project)

1. Create a Supabase project and copy its project URL and publishable key into `.env`.
2. Apply `supabase/schema.sql` in the Supabase SQL Editor.
3. Keep `.env` private. Never put a Supabase secret/service-role key in this API's frontend-facing configuration.
4. For browser authentication, the frontend should use Supabase Auth with the publishable key. Send the resulting access token to this API as `Authorization: Bearer <access_token>`.

## Initial routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/v1/categories` | List active categories |
| GET | `/api/v1/products` | Search/filter active products |
| GET | `/api/v1/products/{product_id}` | View one active product |
| GET/POST | `/api/v1/cart`, `/api/v1/cart/items` | Read and add customer cart items |
| PATCH/DELETE | `/api/v1/cart/items/{product_id}` | Change/remove a cart item |
| GET/PUT | `/api/v1/seller/profile` | Read/create a seller profile |
| GET/POST/PATCH | `/api/v1/seller/products` | List and manage the current seller's products |
| GET | `/api/v1/seller/dashboard` | Product counts for the seller dashboard |

There is no checkout/payment route yet; order tables are reserved for a later project step.
