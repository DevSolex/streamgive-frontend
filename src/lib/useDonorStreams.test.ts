import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getStreams, type Stream } from '@/lib/api';

import { useDonorStreams } from './useDonorStreams';

vi.mock('@/lib/api', () => ({
  getStreams: vi.fn(),
}));

const first = { id: 'stream-1' } as Stream;
const second = { id: 'stream-2' } as Stream;

describe('useDonorStreams', () => {
  beforeEach(() => {
    vi.mocked(getStreams).mockReset();
  });

  it('starts loading and then exposes the streams', async () => {
    vi.mocked(getStreams).mockResolvedValue([first]);
    const { result } = renderHook(() => useDonorStreams('GDONOR'));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.streams).toEqual([first]);
    expect(result.current.loadError).toBe(false);
  });

  it('flags an error when the request fails', async () => {
    vi.mocked(getStreams).mockRejectedValue(new Error('offline'));
    const { result } = renderHook(() => useDonorStreams('GDONOR'));

    await waitFor(() => expect(result.current.loadError).toBe(true));
    expect(result.current.loading).toBe(false);
    expect(result.current.streams).toEqual([]);
  });

  it('fetches again on refresh', async () => {
    vi.mocked(getStreams).mockResolvedValueOnce([first]).mockResolvedValueOnce([second]);
    const { result } = renderHook(() => useDonorStreams('GDONOR'));
    await waitFor(() => expect(result.current.streams).toEqual([first]));

    act(() => result.current.refresh());

    await waitFor(() => expect(result.current.streams).toEqual([second]));
    expect(getStreams).toHaveBeenCalledTimes(2);
  });
});
