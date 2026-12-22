import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useRevokeNgo } from './useRevokeNgo';

vi.mock('@/lib/ngoRegistryClient', () => ({ useNgoRegistryClient: vi.fn() }));

const refresh = vi.fn();
const showToast = vi.fn();
const signAndSend = vi.fn();
const client = { revoke_ngo: vi.fn() };

const ngo = {
  id: 'ngo-1',
  name: 'Alpha NGO',
  ownerAddress: 'G' + 'D'.repeat(55),
} as never;

function setup() {
  return renderHook(() =>
    useRevokeNgo({ address: 'GADMIN', client: client as never, refresh, showToast }),
  );
}

describe('useRevokeNgo', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    refresh.mockResolvedValue(undefined);
    client.revoke_ngo.mockResolvedValue({ signAndSend });
    signAndSend.mockResolvedValue(undefined);
  });

  it('revokes, toasts, refreshes and clears the confirm step on success', async () => {
    const { result } = setup();
    act(() => result.current.setRevokeConfirmId('ngo-1'));
    expect(result.current.revokeConfirmId).toBe('ngo-1');

    await act(async () => {
      await result.current.handleRevoke(ngo);
    });

    expect(client.revoke_ngo).toHaveBeenCalledWith({ ngo_owner: 'G' + 'D'.repeat(55) });
    expect(signAndSend).toHaveBeenCalledTimes(1);
    expect(showToast).toHaveBeenCalledWith('success', 'Alpha NGO revoked.');
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(result.current.busyId).toBeNull();
    expect(result.current.revokeConfirmId).toBeNull();
  });

  it('toasts the error and does not refresh when signing fails', async () => {
    signAndSend.mockRejectedValue(new Error('User declined'));
    const { result } = setup();

    await act(async () => {
      await result.current.handleRevoke(ngo);
    });

    expect(showToast).toHaveBeenCalledWith('error', 'User declined');
    expect(refresh).not.toHaveBeenCalled();
    expect(result.current.busyId).toBeNull();
    expect(result.current.revokeConfirmId).toBeNull();
  });

  it('ignores a second click while a revoke is already in flight', async () => {
    let finish!: () => void;
    signAndSend.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
    const { result } = setup();

    let first!: Promise<void>;
    let second!: Promise<void>;
    await act(async () => {
      first = result.current.handleRevoke(ngo);
      second = result.current.handleRevoke(ngo);
      await Promise.resolve();
    });
    expect(result.current.busyId).toBe('ngo-1');

    await act(async () => {
      finish();
      await Promise.all([first, second]);
    });

    expect(client.revoke_ngo).toHaveBeenCalledTimes(1);
    expect(signAndSend).toHaveBeenCalledTimes(1);
    expect(showToast).toHaveBeenCalledTimes(1);
  });

  it('does nothing without an address or client', async () => {
    const { result } = renderHook(() =>
      useRevokeNgo({ address: null, client: null as never, refresh, showToast }),
    );

    await act(async () => {
      await result.current.handleRevoke(ngo);
    });

    expect(client.revoke_ngo).not.toHaveBeenCalled();
    expect(showToast).not.toHaveBeenCalled();
  });
});
