# Mini ShopSphere

A full-stack e-commerce application with a customer storefront, shopping cart, cash-on-delivery checkout, order history, and an admin dashboard.

Built with **Next.js 16, React 19, JavaScript, Tailwind CSS v4, MongoDB, and Mongoose**.

## Features

### Customer storefront
- Browse products and view product details.
- Search, filter by category, sort by price, and navigate paginated results.
- Add products to a cart, change quantities, and remove items.
- Register, log in, place COD orders, and view order history.
- Keep the cart in localStorage with cross-tab synchronization.

### Admin dashboard
- View product and stock metrics.
- Create, edit, search, and delete products.
- View customer orders and update order status.
- Access a dedicated admin login and protected admin layout.

### Backend
- REST API routes with MongoDB and Mongoose.
- JWT authentication using HTTP-only cookies and bcryptjs password hashing.
- Server-side product price lookup during order creation.
- Cached catalog with tag-based revalidation and indexed product queries.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 App Router |
| UI | React 19, Tailwind CSS v4 |
| Database | MongoDB, Mongoose 8 |
| Authentication | jsonwebtoken, bcryptjs, HTTP-only cookies |
| State | React Context, useSyncExternalStore, localStorage |
| Code quality | ESLint 9, Next.js ESLint configuration |

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create `.env.local` in the project root:

```env
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB=mini-shopsphere
JWT_SECRET=your_long_random_secret
```

`MONGODB_URI` and `JWT_SECRET` are required. `MONGODB_DB` is optional and defaults to `mini-shopsphere`. Keep secrets out of version control.

### 3. Start the application

```bash
npm run dev
```

Open http://localhost:3000.

| Command | Purpose |
| --- | --- |
| `npm install` | Install dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Architecture

```mermaid
flowchart TD
  Browser[Browser: Storefront and Admin UI] --> Pages[Next.js App Router Pages]
  Browser --> API[REST API Route Handlers]
  Browser --> Context[Cart and Auth Context]
  Context <--> Storage[(localStorage: cart)]
  Context --> API
  Pages --> Auth[JWT and Cookie Helpers]
  API --> Auth
  Pages --> Query[Product Query Helpers]
  API --> Query
  Pages --> DB[MongoDB Connection Pool]
  API --> DB
  DB --> Products[(Products)]
  DB --> Users[(Users)]
  DB --> Orders[(Orders)]
```

## Project structure

```text
lib/
├── auth.js                  # JWT and role helpers
├── mongodb.js               # Cached MongoDB connection pool
└── productQuery.js           # Product filtering, sorting and field selection

src/
├── models/
│   ├── Product.js           # Product schema and indexes
│   ├── User.js              # Customer and admin schema
│   └── Order.js             # Order and shipping schemas
├── context/
│   ├── AuthContext.jsx      # Session state and logout
│   └── cartContext.jsx      # Persistent cart and cross-tab sync
├── components/
│   ├── Navbar.jsx           # Role-aware navigation and cart badge
│   ├── AddToCartButton.jsx
│   ├── ProductCard.jsx
│   ├── ProductFilters.jsx
│   ├── Pagination.jsx
│   ├── Provider.jsx
│   └── admin/               # Sidebar, product form, table and stat cards
└── app/
    ├── layout.jsx           # Root layout and providers
    ├── page.jsx             # Home page
    ├── catalog/             # Cached catalog
    ├── products/            # Product listing and details
    ├── cart/                # Cart review
    ├── checkout/            # COD checkout
    ├── orders/              # Customer order history
    ├── login/               # Login
    ├── register/            # Registration
    ├── about/               # Store overview
    ├── admin/               # Protected admin pages
    └── api/                 # REST API route handlers
```

## Application pages

| Route | Purpose |
| --- | --- |
| `/` | Home and category links |
| `/catalog` | Cached product catalog |
| `/products` | Search, filter, sort and paginate products |
| `/products/[id]` | Product details and add to cart |
| `/cart` | Review and update cart quantities |
| `/checkout` | Customer shipping form and COD order placement |
| `/orders` | Customer order history |
| `/login` | Login with role-based redirect |
| `/register` | Customer registration |
| `/about` | Store overview |
| `/admin` | Dashboard metrics |
| `/admin/admin-login` | Admin login |
| `/admin/products` | Searchable, paginated product management |
| `/admin/products/add` | Create a product |
| `/admin/products/edit/[id]` | Edit a product |
| `/admin/orders` | View and update orders |

## Database models

| Model | Main fields |
| --- | --- |
| User | name, email, password, role, timestamps |
| Product | name, price, category, description, image, stock, timestamps |
| Order | user, items, shippingAddress, totalAmount, paymentMethod, paymentStatus, status, timestamps |
| Order item | product reference, name, image, price, quantity |

Users have a `customer` or `admin` role. Orders reference users and contain order items. Product prices and stock cannot be negative; order item quantity must be at least one.

### Product indexes

| Index | Purpose |
| --- | --- |
| `{ createdAt: -1, _id: -1 }` | Newest-first sorting |
| `{ category: 1, price: 1 }` | Category and price queries |
| `{ price: 1, _id: 1 }` | Price sorting with a tie-breaker |

## How it works

### Authentication

1. The user submits login credentials.
2. The API verifies the password using bcryptjs.
3. The API signs a one-hour JWT and sets the role-specific HTTP-only cookie.
4. Authentication helpers verify the cookie and role for protected access.
5. The user is redirected to the admin dashboard or storefront.

### Cart and checkout

1. A customer adds a product to the cart.
2. CartContext stores cart data in localStorage and synchronizes changes across tabs.
3. The customer signs in and submits shipping details at checkout.
4. The server looks up product prices and creates a COD order.
5. The cart is cleared and the customer is redirected to order history.

### Order lifecycle

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Processing
  Processing --> Shipped
  Shipped --> Delivered
  Pending --> Cancelled
  Processing --> Cancelled
  Delivered --> [*]
  Cancelled --> [*]
```

### Catalog caching

The catalog uses `"use cache"` and the `products` cache tag. The configured stale and expiry times are 300 and 600 seconds respectively. Product mutations revalidate the tag using `revalidateTag('products', 'max')`.

## API reference

### Products

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/products` | List products with search, category, sort, page and limit |
| POST | `/api/products` | Create a product |
| GET | `/api/products/[id]` | Get a product |
| PATCH | `/api/products/[id]` | Update a product |
| DELETE | `/api/products/[id]` | Delete a product |

The list endpoint supports a maximum limit of 100. Product mutations revalidate the products cache tag.

### Authentication and customer orders

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a customer |
| POST | `/api/auth/login` | Authenticate and set a role cookie |
| POST | `/api/auth/logout` | Clear authentication cookies |
| GET | `/api/auth/me` | Get the authenticated customer |
| GET | `/api/orders` | List the customer's orders |
| POST | `/api/orders` | Place a COD order using server-verified prices |

### Admin

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/admin/products` | Search and paginate products |
| POST | `/api/admin/products` | Create a product |
| GET | `/api/admin/products/[id]` | Get a product |
| PUT | `/api/admin/products/[id]` | Update a product |
| DELETE | `/api/admin/products/[id]` | Delete a product |
| GET | `/api/admin/orders` | List orders with customer details |
| PATCH | `/api/admin/orders/[id]` | Update order status |

## Notes

- Checkout currently supports cash on delivery (COD).
- The admin product list uses 10 items per page; the storefront listing uses 6.
- The public product mutation routes are documented as public in the current reference. Review authorization on all mutation endpoints before production deployment.
