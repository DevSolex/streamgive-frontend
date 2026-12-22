import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { useApplicationReview } from '@/components/platformAdmin/useApplicationReview';
import type { NgoApplication } from '@/lib/api';

import { ApplicationReviewActions } from './ApplicationReviewActions';

const app: NgoApplication = {
  id: 'app-1',
  ownerAddress: 'G' + 'C'.repeat(55),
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

function makeReview(overrides: Record<string, unknown> = {}) {
  return {
    busyId: null,
    confirmingRejectId: null,
    setConfirmingRejectId: vi.fn(),
    reviewNotes: {},
    setReviewNotes: vi.fn(),
    estimatedFee: null,
    confirmingApproveId: null,
    retryApprovingId: null,
    handleApproveClick: vi.fn(),
    handleCancelApprove: vi.fn(),
    handleConfirmApprove: vi.fn(),
    handleRetryMarkApproved: vi.fn(),
    handleReject: vi.fn(),
    ...overrides,
  } as unknown as ReturnType<typeof useApplicationReview>;
}

function renderActions(review: ReturnType<typeof useApplicationReview>) {
  render(<ApplicationReviewActions app={app} statusFilter="PENDING" review={review} />);
}

describe('ApplicationReviewActions', () => {
  it('starts the approve and reject flows from the first buttons', () => {
    const review = makeReview();
    renderActions(review);

    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(review.handleApproveClick).toHaveBeenCalledWith(app);

    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    expect(review.setConfirmingRejectId).toHaveBeenCalledWith('app-1');
    expect(review.handleReject).not.toHaveBeenCalled();
  });

  it('confirms an approval and shows the fee estimate', () => {
    const review = makeReview({ confirmingApproveId: 'app-1', estimatedFee: '≈ 0.01 XLM' });
    renderActions(review);

    expect(screen.getByText(/Approve Alpha NGO\?/)).toHaveTextContent('Estimated fee: ≈ 0.01 XLM.');

    fireEvent.click(screen.getByRole('button', { name: 'Yes, approve' }));
    expect(review.handleConfirmApprove).toHaveBeenCalledWith(app);
  });

  it('backs out of an approval', () => {
    const review = makeReview({ confirmingApproveId: 'app-1' });
    renderActions(review);

    fireEvent.click(screen.getByRole('button', { name: 'Never mind' }));
    expect(review.handleCancelApprove).toHaveBeenCalledTimes(1);
    expect(review.handleConfirmApprove).not.toHaveBeenCalled();
  });

  it('confirms a rejection', () => {
    const review = makeReview({ confirmingRejectId: 'app-1' });
    renderActions(review);

    expect(screen.getByText('Reject this application?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Yes, reject' }));
    expect(review.handleReject).toHaveBeenCalledWith(app);
  });

  it('backs out of a rejection', () => {
    const review = makeReview({ confirmingRejectId: 'app-1' });
    renderActions(review);

    fireEvent.click(screen.getByRole('button', { name: 'Never mind' }));
    expect(review.setConfirmingRejectId).toHaveBeenCalledWith(null);
    expect(review.handleReject).not.toHaveBeenCalled();
  });
});
