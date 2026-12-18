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

Open `http://127.0.0.1:8000/` for the service information, `/docs` for interactive API documentation, and `/health` for service status. Before Supabase is configured, health works and data endpoints return HTTP 503.

## Supabase project

The project URL and publishable key are configured in the local `.env`. The hosted project is tracked by the ordered SQL files in `supabase/migrations/`; `schema.sql` is the readable initial baseline and matches the first migration. For a fresh project, apply the migration files in filename order. Apply migrations before using their corresponding endpoints. Keep `.env` private; never put a Supabase secret/service-role key in frontend configuration. Browser sign-in uses Supabase Auth, then sends its access token to this API as `Authorization: Bearer <access_token>`.

## Demo catalog

The frontend includes a 50-product demo catalog across ten departments. The matching database seed belongs to the confirmed Auth user `demo.seller@example.com`. Create that test user in Supabase Authentication → Users, mark its email confirmed so no confirmation email is sent, then create an active `seller_profiles` row with store name `Amazon Clone Demo Store` and business email `demo.seller@example.com`. Run `supabase/demo_catalog_seed.sql` in the Supabase SQL Editor to insert or refresh the 50 matching active products. Create `demo.customer@example.com` the same way for customer-flow demonstrations. Set passwords in the Supabase dashboard and share them only with the intended demonstrator; they are not stored in the repository.

## Initial routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/v1/categories` | List active categories |
| GET | `/api/v1/products` | Search/filter active products |
| GET | `/api/v1/products/{product_id}` | View one active product |
| GET/POST | `/api/v1/cart`, `/api/v1/cart/items` | Read and add customer cart items |
| PATCH/DELETE | `/api/v1/cart/items/{product_id}` | Change/remove a cart item |
| POST | `/api/v1/orders/checkout` | Validate stock, create an order, and clear the cart atomically |
| GET | `/api/v1/orders` | Read the signed-in customer's order history |
| GET/PUT | `/api/v1/seller/profile` | Read/create a seller profile |
| GET/POST/PATCH | `/api/v1/seller/products` | List and manage the current seller's products |
| POST | `/api/v1/seller/demo-products` | Add eight sample products to an empty signed-in seller store |
| GET | `/api/v1/seller/dashboard`, `/api/v1/seller/orders` | Seller product counts, order totals, daily sales, and recent orders |

The demo catalog route requires an active seller profile and creates products owned by that seller.

Checkout offers cash on delivery or a simulated card payment. The simulated option only marks an order as paid for the college demo; the app does not collect card data or make real charges. The atomic checkout function checks availability, writes order snapshots, decrements stock, and clears the buyer's cart together.
