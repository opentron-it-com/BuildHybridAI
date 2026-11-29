# TronNote Web Demo (`frontend/`)

**TronNote — Private Notes, Anywhere** is a browser-based notes workspace at `/tronnote` utilizing local `localStorage` persistence, featuring a hybrid AI implementation (`src/lib/tronnote-routing.test.ts`) routed via the Firebase AI Logic Hybrid Inference SDK.

---

## BuildHybridAI 2026 Implementation Summary

TronNote uses **Firebase AI Logic (`firebase/ai` → `generateContent`)** with a dual-route strategy:
* **On-Device Gemini Nano:** Preferred for short summaries, action items, tag suggestions, and notes containing PII patterns, provided local support is available.
* **Cloud Gemini:** Used for larger notes ($\ge 1,800$ characters), cross-note synthesis actions, or unsupported local environments.
* **Inference Badging & Advisor:** The app displays a post-execution badge showing the actual inference source used, and supports an optional local OpenTron Route Advisor that evaluates metadata rather than raw note text.

---

## Local Setup & Testing

1. **Firebase Configuration:** Set up a Firebase Web app in the console with **Firebase AI Logic** (Gemini Developer API) and **App Check** (using reCAPTCHA Enterprise for production).
2. **Environment Variables:** Populate your `.env.local` file from `.env.example`. Use `VITE_FIREBASE_APPCHECK_DEBUG=true` locally if needed.
3. **Execution & Build:**
   ```bash
   npm install
   npm run dev
   # Open http://localhost:5173/tronnote in desktop Chrome 139+
   npm test -- --run src/lib/tronnote-routing.test.ts
   npm run build
   ```
