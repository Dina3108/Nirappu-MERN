# OpsLog

OpsLog is a small full-stack incident and postmortem tracker built with the MERN stack (MongoDB, Express.js, React, Node.js). It gives small engineering teams a single place to log service outages, track triage status, post investigation updates on a timeline, and record root causes once resolved.

## Features

- Log new incidents with title, affected service, severity (`sev1` to `sev4`), owner, and summary
- Live status summary counts (`open`, `investigating`, `mitigated`, `resolved`) computed via MongoDB aggregation
- Filter incidents by status, severity, or keyword search across title, service, and owner
- Update incident status, owner, and root cause (automatically sets or clears `resolvedAt`)
- Post timestamped timeline updates, with optional status transitions in the same action
- Delete resolved or duplicate incident records
- Input validation and structured error responses for malformed IDs, missing fields, and unknown routes

## Technologies Used

- **MongoDB & Mongoose**: Document storage, schema validation, compound indexing, and aggregation counts
- **Node.js & Express.js**: REST API, JSON parsing, CORS configuration, and centralized error middleware
- **React 18 & Vite**: Component-based UI, state management with hooks, and API proxy during development
- **Node Test Runner (`node:test`), Supertest, MongoDB Memory Server**: Isolated API and database integration tests

## Application Architecture

```text
FRIGGA/
├── docker-compose.yml          # Local MongoDB 7 container
├── server/
│   ├── src/
│   │   ├── config/db.js        # Mongoose connection helper
│   │   ├── models/Incident.js  # Incident & embedded timeline schemas
│   │   ├── controllers/        # Request handlers and query logic
│   │   ├── routes/             # Express route definitions
│   │   ├── middleware/         # 404 and Mongoose/JSON error handler
│   │   ├── app.js              # Express app factory (imported by server & tests)
│   │   ├── index.js            # HTTP server entrypoint
│   │   └── seed.js             # Sample dataset loader
│   └── tests/
│       └── incidents.test.js   # API + MongoDB integration suite
└── client/
    └── src/
        ├── api/incidents.js    # Fetch wrapper for /api/incidents
        ├── components/         # IncidentDetail, NewIncidentForm, StatusBadge
        ├── App.jsx             # Main layout, filters, and state sync
        └── styles.css          # Application styles
```

The Express app is separated from `index.js` (`createApp()` in `server/src/app.js`) so integration tests can mount routes directly against an in-memory MongoDB instance without binding a port.

## Setup and Installation

### Prerequisites

- Node.js 20+
- MongoDB (local instance, MongoDB Atlas URI, or Docker)

### 1. Start MongoDB (if using Docker)

```bash
docker compose up -d
```

### 2. Configure and install the backend

```bash
cd server
cp .env.example .env
npm install
```

Update `server/.env` if your MongoDB connection string differs from `mongodb://127.0.0.1:27017/opslog`.

Optional: load 4 sample incidents into MongoDB:

```bash
node src/seed.js
```

### 3. Install the frontend

```bash
cd ../client
npm install
```

## Running the Application

Start the API server (defaults to port `5000`):

```bash
cd server
npm run dev
```

In a separate terminal, start the React dev server (defaults to port `5173`, proxies `/api` to `localhost:5000`):

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Running Tests

```bash
cd server
npm test
```

## Screenshots / Demonstration

*(Add screenshots or a short screen recording of the incident list, creation form, and timeline detail view here before submitting.)*

## Known Limitations

- **No authentication**: There is no user login or role-based access control; any user can log, edit, or delete incidents and type any author name on timeline notes.
- **No pagination**: `GET /api/incidents` returns all matching documents sorted by `createdAt` descending, which is fine for small teams but would need cursor or page-based pagination for large datasets.
- **Polling-free updates**: Changes made by another user appear on refresh or after a local mutation rather than over WebSockets.

## AI Development Experience (Code0)

I used the **Code0 VS Code Extension** as a coding assistant alongside manual implementation and verification. Rather than accepting generated code blindly, I used it to speed up repetitive scaffolding and sanity-check edge cases, then tested every endpoint and UI flow myself.

### Specific Tasks Using Code0

1. **Mongoose schema & validation rules**: Used Code0 to draft the initial `Incident` and embedded `timelineEntrySchema` definitions in `server/src/models/Incident.js`, then manually verified enum values, character limits, and the compound index `{ status: 1, severity: 1, createdAt: -1 }`.
2. **Centralized error handling middleware**: Used Code0 to check Mongoose `ValidationError` and `CastError` shapes so `errorHandler.js` returns consistent `400` responses instead of generic `500` errors. Verified by sending malformed ObjectIds and short payloads in Supertest.
3. **MongoDB aggregation for status counts**: Used Code0 to structure the `$group` pipeline in `listIncidents` so the top summary bar always reflects total counts across statuses even when list filters are active. Verified against seeded records.
4. **React detail & timeline state sync**: Used Code0 to debug stale form state when switching between incidents in `IncidentDetail.jsx` (resetting `status`, `owner`, and `rootCause` via `useEffect` on `incident` change). Verified by switching across multiple incidents in the browser.
5. **API integration test cases**: Used Code0 to outline edge-case test scenarios in `server/tests/incidents.test.js` (malformed IDs, status transitions setting `resolvedAt`, and timeline note creation), then ran the full suite with `node --test`.

