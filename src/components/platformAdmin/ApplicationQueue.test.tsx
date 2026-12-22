import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { useApplicationReview } from '@/components/platformAdmin/useApplicationReview';
import type { NgoApplication } from '@/lib/api';
import { renderWithIntl } from '@/test/renderWithIntl';

import { ApplicationQueue } from './ApplicationQueue';

const OWNER = 'G' + 'A'.repeat(55);

function makeApp(id: string, name: string): NgoApplication {
  return {
    id,
    ownerAddress: OWNER,
    name,
    description: `${name} description`,
    website: null,
    contactEmail: `${id}@example.org`,
    country: null,
    status: 'PENDING',
    reviewNote: null,
    createdAt: '2026-01-15T00:00:00.000Z',
    updatedAt: '2026-01-15T00:00:00.000Z',
  };
}

function makeReview() {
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
  } as unknown as ReturnType<typeof useApplicationReview>;
}

function renderQueue(overrides: Partial<Parameters<typeof ApplicationQueue>[0]> = {}) {
  const props = {
    applications: [] as NgoApplication[],
    totalApplications: 0,
    loading: false,
    loadingMore: false,
    error: null,
    statusFilter: 'PENDING' as const,
    onStatusFilterChange: vi.fn(),
    onLoadMore: vi.fn().mockResolvedValue(undefined),
    review: makeReview(),
    ...overrides,
  };
  renderWithIntl(<ApplicationQueue {...props} />);
  return props;
}

describe('ApplicationQueue', () => {
  it('shows the empty state for the selected status', () => {
    renderQueue({ statusFilter: 'REJECTED' });

    expect(screen.getByText('No rejected applications.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows a loading message and no empty state while loading', () => {
    renderQueue({ loading: true });

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(screen.queryByText('No pending applications.')).not.toBeInTheDocument();
  });

  it('lists the applications and offers to load more', () => {
    const props = renderQueue({
      applications: [makeApp('a1', 'Alpha NGO'), makeApp('a2', 'Beta NGO')],
      totalApplications: 5,
    });

    expect(screen.getByRole('heading', { name: 'Alpha NGO' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Beta NGO' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Load more (2 of 5)' }));
    expect(props.onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('switches the status filter from the tabs', () => {
    const props = renderQueue();

    fireEvent.click(screen.getByRole('tab', { name: 'Approved' }));
    expect(props.onStatusFilterChange).toHaveBeenCalledWith('APPROVED');
  });
});
