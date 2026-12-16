# Nirappu — Smart Form Autofill (MERN Edition)

Nirappu is a full-stack web adaptation of my Chrome extension ([Nirappu-Smart-Form-Autofill](https://github.com/Dina3108/Nirappu-Smart-Form-Autofill)), built with MongoDB, Express.js, React, and Node.js. It lets users manage multiple autofill profiles, test smart field-matching against any form schema, learn new custom fields in one click, and track submitted applications.

## Features

- **Multi-Profile Management**: Create, switch, edit, and delete profiles (`Internship & Job`, `College / Hackathons`, etc.) with live field search and Personal vs Official email routing.
- **Custom Field Rules**: Add unlimited label-to-value rules (e.g., `CGPA`, `Graduation Year`, `Notice Period`) with one-click cleanup for empty rows.
- **Autofill Lab & Field Matcher**: Paste form field labels (or load sample Job / Hackathon forms) and run server-side matching using:
  - Synonym matching for standard profile fields
  - Official vs Personal email detection (`official`, `work`, `college`, `personal`)
  - Levenshtein + Jaccard fuzzy matching for custom fields
  - Form classification (`Job / Internship`, `Education / University`, `Event / Registration`, `General`)
  - Consent/legal field guard (skips checkboxes/terms like `I agree to the Terms and Conditions`)
- **Learn Unmatched Fields**: Fill any unmatched form labels directly in the preview and save them back to the active profile's `customFields` in MongoDB.
- **Application Tracker**: Log submitted forms with company, role, URL, profile used, status (`saved`, `applied`, `interview`, `offer`, `rejected`), and notes, with status summary counts and search/filter controls.
- **Mint Light & Nightlight Dark Theme**: Theme toggle persisted in `localStorage`.

## Technologies Used

- **MongoDB & Mongoose**: `Profile` and `Application` schemas, embedded `customFields`, validation, and `$group` status aggregation
- **Node.js & Express.js**: REST API (`/api/profiles`, `/api/applications`), centralized error middleware, CORS
- **React 18 & Vite**: Tabbed UI (`Profiles`, `Autofill Lab`, `Applications`), custom CSS variables for Mint Light / Nightlight Dark themes
- **Node Test Runner (`node:test`), Supertest, MongoDB Memory Server**: Isolated API and database integration tests

## Application Architecture

```text
FRIGGA/
├── docker-compose.yml              # Local MongoDB 7 container
├── server/
│   ├── src/
│   │   ├── config/db.js            # Mongoose connection helper
│   │   ├── models/
│   │   │   ├── Profile.js          # Profile + embedded customFields schema
│   │   │   └── Application.js      # Application tracker schema
│   │   ├── utils/matcher.js        # Field normalization, fuzzy matching, email routing
│   │   ├── controllers/            # Profile, autofill preview/learn, and tracker handlers
│   │   ├── routes/                 # Express routers
│   │   ├── middleware/             # 404 and Mongoose/JSON error handler
│   │   ├── app.js                  # Express app factory (used by server & tests)
│   │   ├── index.js                # HTTP server entrypoint
│   │   └── seed.js                 # Sample profiles & applications loader
│   └── tests/
│       └── nirappu.test.js         # API + MongoDB integration tests
└── client/
    └── src/
        ├── api/client.js           # Fetch wrapper for backend endpoints
        ├── components/
        │   ├── ProfilesTab.jsx     # Profile switcher, field search, custom rules
        │   ├── AutofillTab.jsx     # Form scanner, match preview, learn fields
        │   └── TrackerTab.jsx      # Application log, filters, status updates
        ├── App.jsx                 # Top-level tabs and theme toggle
        └── styles.css              # Mint Light & Nightlight Dark theme styles
```

## Setup and Installation

### Prerequisites

- Node.js 20+
- MongoDB (local, MongoDB Atlas URI, or Docker)

### 1. Start MongoDB (optional, via Docker)

```bash
docker compose up -d
```

### 2. Configure and install the backend

```bash
cd server
cp .env.example .env
npm install
```

Update `server/.env` if using MongoDB Atlas instead of local MongoDB.

Optional: load sample profiles and applications:

```bash
node src/seed.js
```

### 3. Install the frontend

```bash
cd ../client
npm install
```

## Running the Application

Start the backend API (port `5000`):

```bash
cd server
npm run dev
```

In another terminal, start the React dev server (port `5173`):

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

| Profiles & Mail Routing (Dark Mode) | Custom Fields & Profile Editor |
| :---: | :---: |
| ![Nirappu Profiles Top](screenshots/profiles-top.png) | ![Nirappu Custom Fields](screenshots/profiles-custom.png) |

## Known Limitations

- **No user authentication**: Profiles and tracked applications are stored in a single workspace without login or JWT auth.
- **No browser DOM injection**: Unlike the Chrome extension (`Nirappu-Smart-Form-Autofill`), this web app simulates form matching via pasted/preset field labels rather than injecting into third-party browser tabs.
- **No file storage**: Resume/PDF attachments from the Chrome extension are omitted in this version to keep the MongoDB schema lightweight.

## AI Development Experience (Code0)

I used the **Code0 VS Code Extension** alongside manual coding and testing while porting Nirappu from a Chrome extension (`chrome.storage.local` + DOM scripts) to a MERN web application.

### Specific Tasks Using Code0

1. **Porting `matcher.js` from browser IIFE to Node/Express**: Used Code0 to refactor the Chrome extension's `NirappuIntelligence` matching logic into `server/src/utils/matcher.js` and wrap it in a structured `matchFormFields` response with confidence scores. Verified with Supertest assertions on official vs personal email routing and consent guards.
2. **Mongoose schema design**: Used Code0 to structure `Profile.js` (with embedded `customFields`) and `Application.js`, then checked field validation rules and enum constraints manually.
3. **Centralized error handling**: Used Code0 to verify Mongoose `ValidationError` and `CastError` formatting in `server/src/middleware/errorHandler.js` so invalid IDs and short profile names return `400` JSON errors.
4. **React state synchronization across tabs**: Used Code0 to keep `ProfilesTab` and `AutofillTab` synced when learning new custom fields via `/api/profiles/:id/learn`, ensuring newly learned rules appear immediately in the profile editor.
5. **Integration test suite**: Used Code0 to draft test cases in `server/tests/nirappu.test.js` covering autofill preview, field learning, validation errors, and application CRUD, then ran `npm test` against `mongodb-memory-server`.
