# 🇮🇳 3D Indian Car Customizer & Modification Studio
> **Enterprise-Hardened Automotive WebGL Application (Pure JavaScript)**  
> *Featuring Mahindra Thar 4x4, Tata Nexon Tech, Maruti Suzuki Swift RS, and Hyundai Verna Turbo Fastback*

---

## ⚡ Overview
**GARAGE 3D INDIA** is a cross-device, production-ready 3D automotive customizer built strictly in **pure JavaScript (ESM)** without TypeScript, Python, or SQL databases.

### Key Highlights
- **Showroom Gatekeeper Login (`/login`, `/register`):** Real-time 3D garage backdrop with volumetric sweeping spotlights, interactive amber DRL lighting on input focus, privacy glass shutter animation on password focus, tachometer boost strength gauge, and turbine ignition sound/light sweep transition.
- **Guest Test-Drive Mode:** Instant one-click test-drive ("Continue as Guest") with zero friction, while authenticated tuners unlock cloud-saved garages and shareable 6-character build codes (e.g. `THAR-9X2K`).
- **Core 3D Procedural Engine (Three.js):** Zero broken external `.glb` links. Procedural, accurate Indian vehicle proportions with real-time `MeshPhysicalMaterial` paints (clearcoat, metallic flake, matte wrap, satin PPF), alloy wheel swaps, brake caliper powdercoating, and interior cabin views.
- **RTO Legality & Compliance Checker:** Real-time Motor Vehicles Act (Section 52 & CMVR) compliance engine evaluating window tint VLT%, bullbar bans, straight-pipe decat noise/emissions, and RC endorsement requirements.
- **Live INR (₹) Bill of Materials & EMI Planner:** Dynamic parts calculation with labor installation, 18% GST, interactive down payment / tenure EMI sliders, and printable/shareable Mod Spec Sheets.
- **All 22 Eighth Schedule Indian Languages + English:** Instant top-bar language switcher with automatic RTL mirroring for Urdu, Kashmiri, and Sindhi, powered by `i18next` and Google Noto Sans regional fonts.
- **Web Audio API Sound Synthesizer:** Pure procedural engine revs, turbine ignition spools, and authentic Indian dual-tone trumpet horns (zero external MP3 dependencies).

---

## 📂 Project Architecture

```
car-modifier/
├── backend/                  # Node.js + Express API server (Isolated)
│   ├── src/
│   │   ├── config/           # Environment & security config
│   │   ├── controllers/      # Auth, Cars, Builds, Estimates, Translations
│   │   ├── middleware/       # Helmet, CORS, Rate Limiters, JWT, Validators
│   │   ├── models/           # File-based JSON Database Engine (Atomic write, zero SQL)
│   │   ├── routes/           # Express REST endpoints
│   │   ├── utils/            # RTO rule checker, terrain advisor, pricing BOM
│   │   └── server.js         # Express server entrypoint
│   ├── data/                 # JSON file stores (users.json, builds.json, cars.json)
│   ├── .env.example          # Sample environment variables
│   ├── .env                  # Local environment file
│   └── package.json
├── frontend/                 # Vite + React 3D WebGL SPA (Isolated)
│   ├── src/
│   │   ├── components/
│   │   │   ├── 3d/           # Three.js / R3F Canvas, Vehicles, Cabin, Cameras
│   │   │   ├── auth/         # Glassmorphic Tilt Login/Register with 3D feedback
│   │   │   ├── customizer/   # Paint, Wheels, Suspension, Lights, Interior, Power
│   │   │   ├── hud/          # Desktop floating docks, Mobile swipeable drawer
│   │   │   ├── rto/          # Indian Motor Vehicles Act RTO Modal
│   │   │   ├── estimator/    # Live INR (₹) BOM & EMI Calculator Modal
│   │   │   └── common/       # 22-Language Switcher, Privacy Modal, Garage Drawer
│   │   ├── contexts/         # AuthContext, CustomizerContext, AudioContext
│   │   ├── i18n/             # All 22 Scheduled Indian Languages + English Catalogs
│   │   ├── services/         # API fetch client with HttpOnly cookies
│   │   ├── App.jsx           # Main orchestration
│   │   └── main.jsx          # Root mount
│   ├── index.html            # Noto regional fonts & viewport
│   ├── tailwind.config.js    # Luxury carbon dark theme
│   └── package.json
└── README.md
```

---

## 🚀 Independent Execution & Setup Guide

### 1. Backend Server Setup (`/backend`)

Open a terminal and navigate to `/backend`:
```bash
cd backend
```

Install dependencies:
```bash
npm install
```

Configure environment secrets:
```bash
# Copy template to active .env
cp .env.example .env
```
*(On Windows PowerShell, use: `Copy-Item .env.example .env`)*

Inspect or edit `.env`:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=car_customizer_india_jwt_secret_key_prod_hardened_2026_x89a
CLIENT_URL=http://localhost:5173
```

Start the backend server:
```bash
npm start
```
The REST API will be running at `http://localhost:5000`.  
Health check endpoint: `http://localhost:5000/api/health`

---

### 2. Frontend Studio Setup (`/frontend`)

Open a separate terminal window and navigate to `/frontend`:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:5173`.

To verify a production build:
```bash
npm run build
```

---

## 🛡️ Enterprise Security Hardening

| Protection Layer | Defense Mechanism |
| :--- | :--- |
| **Password Hashing** | `bcryptjs` with salt rounds = 12 (never plaintext) |
| **Session Security** | Short-lived JWTs stored in `HttpOnly`, `SameSite=Strict`, `Secure` (prod) cookies (immune to XSS `localStorage` theft) |
| **Brute Force Defense** | `express-rate-limit` (max 5 requests per 15 minutes on auth endpoints) |
| **HTTP Security Headers** | `helmet` configured with Content Security Policy, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and HSTS |
| **CORS Lockdown** | Whitelisted frontend origin (`CLIENT_URL` / `http://localhost:5173`) with `credentials: true` |
| **Prototype Pollution Shield**| Middleware recursively strips `__proto__`, `constructor`, and `prototype` keys from all JSON payloads |
| **Payload Limiting** | Max payload restricted to `50kb` to eliminate memory DOS |
| **Error Handling** | Centralized error handler returning structured JSON with no stack trace or path disclosure in production |

---

## 🇮🇳 All 22 Scheduled Indian Languages Supported

1. **Assamese (অসমীয়া)**
2. **Bengali (বাংলা)**
3. **Bodo (बड़ो)**
4. **Dogri (डोगरी)**
5. **Gujarati (ગુજરાતી)**
6. **Hindi (हिन्दी)**
7. **Kannada (ಕನ್ನಡ)**
8. **Kashmiri (كٲشُر)** *(Automatic RTL Mirroring)*
9. **Konkani (कोंकणी)**
10. **Maithili (मैथिली)**
11. **Malayalam (മലയാളം)**
12. **Manipuri / Meitei (ꯃꯩꯇꯩꯂꯣꯟ)**
13. **Marathi (मराठी)**
14. **Nepali (नेपाली)**
15. **Odia (ଓଡ଼ିଆ)**
16. **Punjabi (ਪੰਜਾਬੀ)**
17. **Sanskrit (संस्कृतम्)**
18. **Santali (ᱥᱟᱱᱛᱟᱲᱤ)**
19. **Sindhi (سنڌي)** *(Automatic RTL Mirroring)*
20. **Tamil (தமிழ்)**
21. **Telugu (తెలుగు)**
22. **Urdu (اردو)** *(Automatic RTL Mirroring)*
+ **English**

---

## ⌨️ Desktop Keyboard Shortcuts
- **`1` to `5`** — Instant Camera Preset Angles (Front 3/4, Side Stance, Wheel Detail, Rear 3/4, Blueprint Top)
- **`R`** — Reset Camera & Stock Stance
- **`L`** — Toggle 3D Bi-LED Headlights ON/OFF
