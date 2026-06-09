# Cadence – Local Development Setup

## Prerequisites
- **Node.js 18+** installed ([nodejs.org](https://nodejs.org))
- **npm** (comes with Node.js)

## Steps to run locally

### 1. Install dependencies
Open the project folder in VS Code, then open the terminal (`Ctrl+`` `) and run:
```
npm install
```

### 2. Set up your environment
The `.env` file is already pre-filled with your Supabase credentials.

To enable AI scoring (recording + feedback), you also need a **Lovable API key**:
1. Log into [lovable.dev](https://lovable.dev) → Settings → API Keys
2. Copy your API key
3. Open `.env` and add:
   ```
   VITE_LOVABLE_API_KEY=your_key_here
   ```
   Without this key, the app runs but submitting a recording will show an error.

### 3. Start the dev server
```
npm run dev
```

Then open **http://localhost:5173** in your browser. Done!

## Notes
- This is a standard Vite + React SPA — no Cloudflare Workers or server needed.
- All data goes directly from your browser to Supabase (same database as on Lovable).
- Your existing Supabase account and data are fully intact.
