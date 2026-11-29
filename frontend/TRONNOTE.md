# TronNote Web demo

TronNote is a focused notes workspace available at `/tronnote`. Notes are stored in the browser's local storage. Standard AI actions send only the selected note to Firebase AI Logic. **Synthesize all notes** explicitly sends every non-empty note; the interface reports whether the SDK actually used on-device or cloud inference.

**Hosted judging demo:** [https://triplemlogisticstimemngt-41f69.web.app/tronnote](https://triplemlogisticstimemngt-41f69.web.app/tronnote)

## BuildHybridAI submission summary

**TronNote — Private Notes, Anywhere** helps people summarize and organize notes while keeping short, routine tasks on-device when supported. Longer notes, complex tasks, or unavailable local models can use cloud inference through the same Firebase AI Logic hybrid SDK.

The hackathon-specific work in this repository adds the TronNote web workspace, local note persistence, hybrid Firebase AI Logic calls for summaries, action items, tags, and multi-note synthesis, App Check setup, and UI feedback showing the actual inference source. Firebase AI Logic is imported and called at runtime in [`src/lib/tronnote-firebase.ts`](src/lib/tronnote-firebase.ts).

OpenTron is the existing foundation: its local-first approach and deterministic routing informed TronNote's bounded routing policy. The optional Java route advisor receives only action and note metadata; it does not receive note text or call a model. All generation stays in the frontend Firebase AI Logic SDK.

The optional OpenTron route advisor at `/v1/tronnote/route` receives only action, character/line counts, and a boolean indicating whether common sensitive patterns were detected. It never receives note text and does not make model calls. If the endpoint is unavailable, the browser applies the same routing policy. This advisor does not redact note content; Firebase AI Logic hybrid fallback may send a note to cloud inference, so always check the displayed inference source.

## Firebase setup

1. Register a Web app in Firebase and enable Firebase AI Logic with the Gemini Developer API.
2. Enable App Check for Firebase AI Logic. For production, register the web app with the reCAPTCHA Enterprise provider (Google Cloud Fraud Defense) and set its site key.
3. Copy `.env.example` to `.env.local` and fill in the Firebase Web app values.
4. For local development only, set `VITE_FIREBASE_APPCHECK_DEBUG=true`; no attestation-provider key is needed. Either register the generated browser token in Firebase Console, or set `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN` to a token already registered there. Keep tokens out of source control. Never deploy a debug build or token.
5. Start the frontend with `npm run dev`, then open `http://localhost:5173/tronnote`.

The hybrid SDK prefers on-device inference for short summaries, action items, and tags, and keeps notes with common email/phone patterns local-first. Other notes with 1,800 or more characters, and all-notes synthesis, prefer cloud inference. Firebase AI Logic can still use the alternative route; the result badge shows the actual source. The Web on-device path requires desktop Chrome 139 or later and an available Chrome Prompt API model. The first model download may take time.

Run `npm test -- --run src/lib/tronnote-routing.test.ts` for routing tests and `npm run build:tauri` to type-check and build the frontend.

## Submission checklist

- Select Web (Chrome) as the project platform.
- Keep the GitHub repository public and licensed under Apache-2.0.
- Hosted judging demo: https://triplemlogisticstimemngt-41f69.web.app/tronnote
- Provide a public YouTube demonstration video no longer than three minutes, in English or with English subtitles.
- Use the installer and access the app at http://127.0.0.1:5173/tronnote
