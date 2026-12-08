# SwiftParcel — Courier Booking & Tracking System (Set A)

**Course:** ITUE301 — Advanced Web Development Frameworks  
**Roll Number:** `24DCE035` | **Batch:** `B`  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

---

## Project Structure

```text
itue301-exam-24DCE035-B/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   └── routes/
│       ├── authRoutes.js
│       ├── hubRoutes.js
│       └── parcelRoutes.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   └── client.js
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        └── pages/
            ├── AgentPanel.jsx
            ├── BookParcelPage.jsx
            ├── HubsPage.jsx
            ├── LoginPage.jsx
            └── MyParcelsPage.jsx
```

---

## MongoDB Setup & Seeding

1. Ensure MongoDB Community Server is running locally on `127.0.0.1:27017` (or configure an Atlas URI).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_strong_secret_key
   ```
3. Seed hubs (including 1 non-operational hub) and demo accounts (`customer` and `agent`):
   ```bash
   cd backend
   npm run seed
   ```

### Seeded Demo Accounts
- **Customer:** `customer@swiftparcel.in` / `Customer@123` (`role: customer`)
- **Delivery Agent:** `agent@swiftparcel.in` / `Agent@123` (`role: agent`)

---

## How to Run

### 1. Backend
```bash
cd backend
npm install
# Configure backend/.env based on backend/.env.example
npm run seed
npm start
# Or: node server.js
```
The API server starts on `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
npm install
# Configure frontend/.env based on frontend/.env.example (VITE_API_URL=http://localhost:5000)
npm run dev
```
For production build:
```bash
cd frontend
npm run build
```

---

## REST API & Richardson Maturity Model (Task 3)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a customer (`role` always forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue 1h JWT (`id`, `role`) |
| `GET` | `/api/v1/hubs` | Public | List hubs (`node-cache` 60s TTL, `X-Cache` header) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/api/v1/parcels` | Customer | Book parcel, compute charge server-side, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | Fetch customer's parcels sorted newest first + populate hub |
| `GET` | `/api/v1/parcels` | Agent | List all parcels for agent status management |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel a `booked` parcel (`403` if not owner) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance status (`booked -> in-transit -> out-for-delivery -> delivered`) |

**Richardson Maturity Model Level:** **Level 2 (HTTP Verbs and Status Codes)**.  
The API exposes distinct resource-oriented URIs (`/api/v1/hubs`, `/api/v1/parcels/:id/cancel`) and pairs them with semantic HTTP methods (`GET`, `POST`, `PATCH`) and standard response status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return structured JSON payloads without HATEOAS hypermedia control links.

---

## Lazy Loading & Bundle Size Evidence (Task 2)

Measured from `npm run build` (`vite build`) before and after converting `AgentPanel` to `React.lazy` + `Suspense`:

| Build Configuration | Main JS Bundle File | Main JS Size | Gzipped Size | Separate Lazy Chunk |
| --- | --- | --- | --- | --- |
| Before lazy loading | `dist/assets/index-BH2cqjc3.js` | `291.16 kB` | `90.57 kB` | None |
| After lazy loading (`React.lazy` + `Suspense`) | `dist/assets/index-CN36MQdk.js` | `287.54 kB` | `90.14 kB` | `dist/assets/AgentPanel-D-v8Oe-z.js` (`5.08 kB` / `1.81 kB` gzip) |

Splitting `AgentPanel` into its own chunk removes agent-only UI code from the initial customer bundle so it downloads only when `/agent` is visited.

---

## Caching Response-Time Evidence (Task 5b)

Measured `GET /api/v1/hubs` across 3 cache misses (after startup / `PATCH /api/v1/hubs/:id` invalidation) and 3 cache hits:

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Request 1 | `21.49` | `1.27` |
| Request 2 | `6.34` | `1.16` |
| Request 3 | `4.36` | `0.79` |
| **Average** | **`10.73 ms`** | **`1.07 ms`** |

*(End-to-end HTTP client fetch averages across the same 3 runs: `18.43 ms` MISS vs `8.02 ms` HIT.)*

**Interpretation:** Cache hits are roughly **10× faster** at the server handler (`1.07 ms` vs `10.73 ms`) because `node-cache` serves the hub list directly from in-process RAM instead of executing a MongoDB query and BSON deserialization round-trip.

---

## Event-Driven Non-Blocking Notification Log (Task 5c)

Console output from `node server.js` during `POST /api/v1/parcels` demonstrating that `requestLogger` records the `201` HTTP response immediately (~27 ms) before the 2-second async SMS listener finishes (`[NOTIFY] done`):

```text
[NOTIFY] start 2026-12-08T08:40:24.342Z | Sending SMS for SP17967192243195356 (Mumbai) to customer@swiftparcel.in
[POST] [/api/v1/parcels] [201] [27.10 ms]
[NOTIFY] done 2026-12-08T08:40:26.343Z | SMS notification sent for SP17967192243195356
```

---

## Horizontal Scaling Analysis (Task 5d)

When running 3 backend instances behind a load balancer, in-memory `node-cache` creates per-instance cache inconsistency because `PATCH /api/v1/hubs/:id` only invalidates the cache on the instance that handled it, leaving stale hub data on the other 2 instances. Similarly, an in-process `EventEmitter` ties background notification work to a single server process, so events are lost if that instance crashes or restarts and cannot be load-balanced across workers. To preserve **stateless service design**—where any instance can serve any request identically without local memory state—replace `node-cache` with a shared external cache like **Redis** and replace the in-process `EventEmitter` with a durable distributed message queue/broker such as **BullMQ (Redis)** or **RabbitMQ**.
