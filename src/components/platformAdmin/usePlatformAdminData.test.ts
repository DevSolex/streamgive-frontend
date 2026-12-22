import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { listNgoApplications } from '@/lib/adminApi';
import { getNgos } from '@/lib/api';

import { usePlatformAdminData } from './usePlatformAdminData';

vi.mock('@/lib/adminApi', () => ({ listNgoApplications: vi.fn() }));
vi.mock('@/lib/api', () => ({ getNgos: vi.fn() }));

const listMock = vi.mocked(listNgoApplications);
const getNgosMock = vi.mocked(getNgos);
const signMessage = vi.fn();
const showToast = vi.fn();

const application = { id: 'app-1', name: 'Alpha NGO', status: 'PENDING' };
const verified = { id: 'ngo-1', name: 'Verified NGO', verified: true };
const unverified = { id: 'ngo-2', name: 'Unverified NGO', verified: false };

function setup(address: string | null = 'GADMIN') {
  return renderHook(() =>
    usePlatformAdminData({ address, signMessage: signMessage as never, showToast }),
  );
}

describe('usePlatformAdminData', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    listMock.mockResolvedValue({ applications: [application], total: 1, limit: 20, offset: 0 } as never);
    getNgosMock.mockResolvedValue([verified, unverified] as never);
  });

  it('loads the pending applications and only the verified NGOs', async () => {
    const { result } = setup();

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(listMock).toHaveBeenCalledWith('GADMIN', signMessage, 'PENDING');
    expect(result.current.applications).toEqual([application]);
    expect(result.current.totalApplications).toBe(1);
    expect(result.current.verifiedNgos).toEqual([verified]);
    expect(result.current.error).toBeNull();
  });

  it('reports the error message when loading fails', async () => {
    listMock.mockRejectedValue(new Error('Not the admin address'));
    const { result } = setup();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe('Not the admin address');
    expect(result.current.applications).toEqual([]);
  });

  it('falls back to a default message for a non-Error failure', async () => {
    listMock.mockRejectedValue('nope');
    const { result } = setup();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toMatch(/Failed to load applications/);
  });

  it('reloads on refresh and clears an earlier error', async () => {
    listMock.mockRejectedValueOnce(new Error('Temporary failure'));
    const { result } = setup();
    await waitFor(() => expect(result.current.error).toBe('Temporary failure'));

    await act(async () => {
      await result.current.refresh();
    });

    expect(listMock).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.applications).toEqual([application]);
  });

  it('reloads for the new status when the filter changes', async () => {
    const { result } = setup();
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setStatusFilter('APPROVED');
    });

    await waitFor(() =>
      expect(listMock).toHaveBeenLastCalledWith('GADMIN', signMessage, 'APPROVED'),
    );
  });

  it('does not load anything without an address', async () => {
    setup(null);

    await Promise.resolve();

    expect(listMock).not.toHaveBeenCalled();
    expect(getNgosMock).not.toHaveBeenCalled();
  });
});
