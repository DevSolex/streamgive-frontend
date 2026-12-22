import { describe, expect, it } from 'vitest';

import { formatDateTime } from './format';

// The scheduled start date on the dashboard is formatted with the app locale,
// not the browser's, so the same instant reads differently per language.
describe('formatDateTime locale', () => {
  const iso = '2026-03-05T14:30:00Z';
  const utc = { timeZone: 'UTC' };

  it('uses the given locale', () => {
    expect(formatDateTime(iso, 'en-US', utc)).toMatch(/^3\/5\/2026/);
    expect(formatDateTime(iso, 'es', utc)).toMatch(/^5\/3\/2026/);
    expect(formatDateTime(iso, 'fr', utc)).toMatch(/^05\/03\/2026/);
  });
});
