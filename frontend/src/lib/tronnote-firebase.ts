import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { CustomProvider, initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  InferenceSource,
} from 'firebase/ai';
import { resolveInferencePlan, type NoteAction } from './tronnote-routing';

export interface NoteInferenceResult {
  text: string;
  source: 'on_device' | 'in_cloud';
  preferred: 'on-device' | 'cloud';
  reason: string;
  advisor: 'opentron-backend' | 'browser-fallback';
}

declare global {
  interface Window {
    FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string;
  }
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
let appCheckInitialized = false;

function getFirebaseApp(): FirebaseApp {
  const missing = [
    ['VITE_FIREBASE_API_KEY', firebaseConfig.apiKey],
    ['VITE_FIREBASE_AUTH_DOMAIN', firebaseConfig.authDomain],
    ['VITE_FIREBASE_PROJECT_ID', firebaseConfig.projectId],
    ['VITE_FIREBASE_APP_ID', firebaseConfig.appId],
  ]
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length > 0) {
    throw new Error(`Firebase is not configured. Set these Vite variables: ${missing.join(', ')}.`);
  }

  const app = getApps().find((candidate) => candidate.name === '[DEFAULT]') ??
    initializeApp(firebaseConfig);
  initializeAppCheckIfNeeded(app);
  return app;
}

function initializeAppCheckIfNeeded(app: FirebaseApp): void {
  if (appCheckInitialized) return;

  const siteKey = import.meta.env.VITE_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY;
  const debugEnabled =
    import.meta.env.DEV && import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG === 'true';
  if (!siteKey && !debugEnabled) {
    throw new Error(
      'Firebase App Check needs VITE_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY. ' +
      'In local development, also enable VITE_FIREBASE_APPCHECK_DEBUG and register the printed debug token.',
    );
  }

  if (debugEnabled) {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN =
      import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN || true;
  }
  initializeAppCheck(app, {
    provider: debugEnabled
      ? new CustomProvider({
          getToken: async () => {
            throw new Error('Firebase App Check debug token was not used.');
          },
        })
      : new ReCaptchaEnterpriseProvider(siteKey),
    isTokenAutoRefreshEnabled: true,
  });
  appCheckInitialized = true;
}

function makePrompt(action: NoteAction, title: string, content: string): string {
  const instructions: Record<NoteAction, string> = {
    summary: 'Summarize the note in a few concise bullet points. Preserve important details.',
    'action-items': 'Extract concrete action items as a checklist. If there are none, say so.',
    tags: 'Suggest up to five short, useful tags. Return only the tags, one per line.',
    'deep-synthesis': 'Synthesize patterns across all notes, including shared themes, relationships, implications, and open questions. Distinguish evidence from speculation.',
  };
  const contentLabel = action === 'deep-synthesis' ? 'Notes' : 'Note';
  return `${instructions[action]}\n\n${contentLabel} title: ${title || 'Untitled'}\n\n${contentLabel}:\n${content}`;
}

export async function runNoteAction(
  action: NoteAction,
  title: string,
  content: string,
  onDeviceProgress: (progress: number) => void,
): Promise<NoteInferenceResult> {
  const app = getFirebaseApp();
  initializeAppCheckIfNeeded(app);

  const plan = await resolveInferencePlan(content, action);
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  const model = getGenerativeModel(ai, {
    mode: plan.preference === 'cloud'
      ? InferenceMode.PREFER_IN_CLOUD
      : InferenceMode.PREFER_ON_DEVICE,
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: 'text', languages: ['en'] }],
        expectedOutputs: [{ type: 'text', languages: ['en'] }],
      },
    },
  });

  void model.initializeDeviceModel(onDeviceProgress).catch((error: unknown) => {
    console.warn('On-device model initialization failed; hybrid inference will still be attempted.', error);
  });

  const result = await model.generateContent(makePrompt(action, title, content));
  const source = result.response.inferenceSource;
  if (source !== InferenceSource.ON_DEVICE && source !== InferenceSource.IN_CLOUD) {
    throw new Error('Firebase AI Logic returned an unknown inference source.');
  }
  return {
    text: result.response.text(),
    source,
    preferred: plan.preference,
    reason: plan.reason,
    advisor: plan.advisor ?? 'browser-fallback',
  };
}
