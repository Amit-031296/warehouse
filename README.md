# 5×5 Warehouse Shuttle — Frontend

React + Vite single-page application for operating and monitoring the **5×5 Warehouse Shuttle** (`A1`–`E5`), featuring role-based UI controls (`Admin`, `Technician`, `Auditor`), green/red floor occupancy visualization, load/unload forms, and an Admin User Management modal.

---

## Tech Stack

- **Framework:** React 18+ with Vite
- **Styling:** Tailwind CSS
- **HTTP Client:** Native `fetch` wrapper with DRF `Basic` authentication (`src/api/warehouseApi.tsx`)

---

## Getting Started


### 1. Prerequisites

- **Node.js** 18+ and **npm**
- Running Django REST Framework backend (defaults to `http://127.0.0.1:8000/`)

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Local Development Server

```bash
npm run dev
```

Open the URL shown in your terminal (typically `http://localhost:5173`).

---

## UI Features & Role Behavior

### 5×5 Warehouse Floor (`A1`–`E5`)
- **`A1` (Amber):** Transfer point (`In / Out`).
- **Unoccupied Slots (Green):** Available storage locations. Clicking a green cell pre-fills the **Load Pallet** form's target slot.
- **Occupied Slots (Red):** Displays `Pallet ID`, `SKU`, `Units`, and `Description`. Clicking a red cell pre-fills the **Unload Pallet** form.

### Role-Based Access in UI

| Role | Capabilities |
| :--- | :--- |
| **Auditor** | Read-only access to the 5×5 floor grid and slot details. |
| **Technician** | View grid + submit **Load (`A1 → Storage`)** and **Unload (`Storage → A1`)** forms. |
| **Admin** | Full Technician access + **Manage Users** modal (`Add`, `Edit`, `Delete` users/roles) + **Reset Seed Data**. |

---

## Deployment Notes

1. Build the static bundle:
   ```bash
   npm run build
   ```
2. Deploy the generated **`dist/`** directory to any static host 
  - Ensure your backend's `CORS_ALLOWED_ORIGINS` includes your deployed frontend URL

---
