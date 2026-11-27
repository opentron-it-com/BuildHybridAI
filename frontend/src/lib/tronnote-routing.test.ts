import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CLOUD_ESCALATION_CHARACTERS,
  getInferencePlan,
  resolveInferencePlan,
} from './tronnote-routing';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getInferencePlan', () => {
  it('prefers on-device inference for short everyday note actions', () => {
    expect(getInferencePlan('A short note', 'summary').preference).toBe('on-device');
    expect(getInferencePlan('A short note', 'action-items').preference).toBe('on-device');
  });

  it('prefers cloud inference for deep synthesis and notes at the length threshold', () => {
    expect(getInferencePlan('Short note', 'deep-synthesis').preference).toBe('cloud');
    expect(getInferencePlan('x'.repeat(CLOUD_ESCALATION_CHARACTERS), 'summary').preference).toBe('cloud');
  });

  it('keeps sensitive-looking notes local-first even when they exceed the length threshold', () => {
    const note = `${'x'.repeat(CLOUD_ESCALATION_CHARACTERS)} contact person@example.com`;

    expect(getInferencePlan(note, 'summary').preference).toBe('on-device');
  });

  it('uses the OpenTron advisor with metadata only when it is available', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ preference: 'PREFER_ON_DEVICE', reason: 'Sensitive note.' }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const content = 'Contact me at private@example.com';

    const result = await resolveInferencePlan(content, 'summary');
    const requestBody = JSON.parse(fetchMock.mock.calls[0][1].body);

    expect(result.advisor).toBe('opentron-backend');
    expect(requestBody).toEqual({
      action: 'summary',
      characterCount: content.length,
      lineCount: 1,
      sensitiveSignalsDetected: true,
    });
    expect(requestBody).not.toHaveProperty('content');
  });

  it('falls back to browser routing when the OpenTron advisor is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    const result = await resolveInferencePlan('Short note', 'summary');

    expect(result.advisor).toBe('browser-fallback');
    expect(result.preference).toBe('on-device');
  });
});
