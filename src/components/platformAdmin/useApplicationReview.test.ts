import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { reviewNgoApplication } from '@/lib/adminApi';
import type { NgoApplication } from '@/lib/api';

import { useApplicationReview } from './useApplicationReview';

vi.mock('@/lib/adminApi', () => ({ reviewNgoApplication: vi.fn() }));
vi.mock('@/lib/ngoRegistryClient', () => ({ useNgoRegistryClient: vi.fn() }));

const app: NgoApplication = {
  id: 'app-1',
  ownerAddress: 'G' + 'D'.repeat(55),
  name: 'Alpha NGO',
  description: 'Helps people',
  website: null,
  contactEmail: 'alpha@example.org',
  country: null,
  status: 'PENDING',
  reviewNote: null,
  createdAt: '2026-01-15T00:00:00.000Z',
  updatedAt: '2026-01-15T00:00:00.000Z',
};

const reviewMock = vi.mocked(reviewNgoApplication);
const signMessage = vi.fn();
const refresh = vi.fn();
const showToast = vi.fn();
const signAndSend = vi.fn();
const client = { approve_ngo: vi.fn() };

function setup() {
  return renderHook(() =>
    useApplicationReview({
      address: 'GADMIN',
      signMessage: signMessage as never,
      client: client as never,
      refresh,
      showToast,
    }),
  );
}

describe('useApplicationReview', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    refresh.mockResolvedValue(undefined);
    client.approve_ngo.mockResolvedValue({ built: { fee: '100' }, signAndSend });
  });

  it('rejects an application, toasts and refreshes', async () => {
    reviewMock.mockResolvedValue(app);
    const { result } = setup();

    await act(async () => {
      await result.current.handleReject(app);
    });

    expect(reviewMock).toHaveBeenCalledWith('GADMIN', signMessage, 'app-1', 'reject', undefined);
    expect(showToast).toHaveBeenCalledWith('info', 'Alpha NGO rejected.');
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(result.current.busyId).toBeNull();
  });

  it('shows the error and skips the refresh when a rejection fails', async () => {
    reviewMock.mockRejectedValue(new Error('Denied'));
    const { result } = setup();

    await act(async () => {
      await result.current.handleReject(app);
    });

    expect(showToast).toHaveBeenCalledWith('error', 'Denied');
    expect(refresh).not.toHaveBeenCalled();
    expect(result.current.busyId).toBeNull();
  });

  it('builds the approve tx on the first click, then signs and marks it approved on confirm', async () => {
    signAndSend.mockResolvedValue(undefined);
    reviewMock.mockResolvedValue(app);
    const { result } = setup();

    await act(async () => {
      await result.current.handleApproveClick(app);
    });
    expect(result.current.confirmingApproveId).toBe('app-1');
    expect(result.current.estimatedFee).toContain('XLM');
    expect(signAndSend).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.handleConfirmApprove(app);
    });

    expect(signAndSend).toHaveBeenCalledTimes(1);
    expect(reviewMock).toHaveBeenCalledWith('GADMIN', signMessage, 'app-1', 'approve', undefined);
    expect(showToast).toHaveBeenCalledWith('success', 'Alpha NGO approved.');
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(result.current.confirmingApproveId).toBeNull();
  });

  it('leaves the application pending when the wallet or transaction fails', async () => {
    signAndSend.mockRejectedValue(new Error('Wallet rejected'));
    const { result } = setup();

    await act(async () => {
      await result.current.handleApproveClick(app);
    });
    await act(async () => {
      await result.current.handleConfirmApprove(app);
    });

    expect(showToast).toHaveBeenCalledWith('error', 'Wallet rejected');
    expect(reviewMock).not.toHaveBeenCalled();
    expect(result.current.retryApprovingId).toBeNull();
    expect(result.current.confirmingApproveId).toBeNull();
  });
});
