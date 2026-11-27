export type NoteAction = 'summary' | 'action-items' | 'tags' | 'deep-synthesis';
export type InferencePreference = 'on-device' | 'cloud';

export const CLOUD_ESCALATION_CHARACTERS = 1800;

export interface InferencePlan {
  preference: InferencePreference;
  reason: string;
  advisor?: 'opentron-backend' | 'browser-fallback';
}

function hasSensitiveSignals(content: string): boolean {
  return /\b[\w.+-]+@[\w.-]+\.[A-Z]{2,}\b/i.test(content) ||
    /(?:\+?\d[\d\s().-]{7,}\d)/.test(content);
}

export function getInferencePlan(content: string, action: NoteAction): InferencePlan {
  if (action === 'deep-synthesis') {
    return { preference: 'cloud', reason: 'Deep synthesis is better suited to cloud inference.' };
  }
  if (hasSensitiveSignals(content)) {
    return { preference: 'on-device', reason: 'Sensitive-looking content was detected; prefer on-device inference.' };
  }
  if (content.length >= CLOUD_ESCALATION_CHARACTERS) {
    return { preference: 'cloud', reason: 'This note is longer than the local-first threshold.' };
  }
  return { preference: 'on-device', reason: 'This quick note fits the local-first threshold.' };
}

export async function resolveInferencePlan(
  content: string,
  action: NoteAction,
): Promise<InferencePlan> {
  const fallback = getInferencePlan(content, action);
  const request = {
    action,
    characterCount: content.length,
    lineCount: content.split(/\r\n|\r|\n/).length,
    sensitiveSignalsDetected: hasSensitiveSignals(content),
  };

  try {
    const response = await fetch(
      import.meta.env.VITE_TRONNOTE_ROUTER_URL || '/v1/tronnote/route',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal: AbortSignal.timeout(1500),
      },
    );
    if (!response.ok) {
      throw new Error(`OpenTron route advisor returned HTTP ${response.status}`);
    }

    const result: unknown = await response.json();
    if (
      typeof result !== 'object' ||
      result === null ||
      !('preference' in result) ||
      !('reason' in result) ||
      (result.preference !== 'PREFER_ON_DEVICE' && result.preference !== 'PREFER_IN_CLOUD') ||
      typeof result.reason !== 'string'
    ) {
      throw new Error('OpenTron route advisor returned an invalid routing decision.');
    }
    return {
      preference: result.preference === 'PREFER_IN_CLOUD' ? 'cloud' : 'on-device',
      reason: result.reason,
      advisor: 'opentron-backend',
    };
  } catch (error) {
    console.info('[TronNote] OpenTron route advisor unavailable; using browser policy.', error);
    return { ...fallback, advisor: 'browser-fallback' };
  }
}
