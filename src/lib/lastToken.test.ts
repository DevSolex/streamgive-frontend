import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { getStoredTokenChoice, LAST_TOKEN_STORAGE_KEY, storeTokenChoice } from './lastToken';

describe('last token choice', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when nothing is stored', () => {
    expect(getStoredTokenChoice()).toBeNull();
  });

  it('returns a token choice that was stored', () => {
    storeTokenChoice('usdc');

    expect(localStorage.getItem(LAST_TOKEN_STORAGE_KEY)).toBe('usdc');
    expect(getStoredTokenChoice()).toBe('usdc');
  });

  it('falls back to null when the stored token is no longer available', () => {
    localStorage.setItem(LAST_TOKEN_STORAGE_KEY, 'eurc');

    expect(getStoredTokenChoice()).toBeNull();
  });

  it('does not store a custom asset or an unknown token', () => {
    storeTokenChoice('custom');
    storeTokenChoice('eurc');

    expect(localStorage.getItem(LAST_TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('falls back to null when reading storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    expect(getStoredTokenChoice()).toBeNull();
  });

  it('does not throw when writing storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });

    expect(() => storeTokenChoice('usdc')).not.toThrow();
  });
});
