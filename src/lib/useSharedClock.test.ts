import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useSharedClock } from './useSharedClock';

describe('useSharedClock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shares one timer between subscribers and stops it after the last unmounts', () => {
    const setSpy = vi.spyOn(globalThis, 'setInterval');
    const clearSpy = vi.spyOn(globalThis, 'clearInterval');

    const first = renderHook(() => useSharedClock());
    const second = renderHook(() => useSharedClock());
    const third = renderHook(() => useSharedClock());

    expect(setSpy).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(second.result.current).toBe(first.result.current);
    expect(third.result.current).toBe(first.result.current);

    first.unmount();
    second.unmount();
    expect(clearSpy).not.toHaveBeenCalled();

    third.unmount();
    expect(clearSpy).toHaveBeenCalledTimes(1);
  });
});
