import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { useRevokeNgo } from '@/components/platformAdmin/useRevokeNgo';
import type { Ngo } from '@/lib/api';
import { renderWithIntl } from '@/test/renderWithIntl';

import { VerifiedNgoList } from './VerifiedNgoList';

const ngo: Ngo = {
  id: 'ngo-1',
  ownerAddress: 'G' + 'B'.repeat(55),
  name: 'Alpha NGO',
  verified: true,
  createdAt: '2026-01-15T00:00:00.000Z',
  updatedAt: '2026-01-15T00:00:00.000Z',
};

function makeRevoke(overrides: Record<string, unknown> = {}) {
  return {
    busyId: null,
    revokeConfirmId: null,
    setRevokeConfirmId: vi.fn(),
    handleRevoke: vi.fn(),
    ...overrides,
  } as unknown as ReturnType<typeof useRevokeNgo>;
}

describe('VerifiedNgoList', () => {
  it('shows the empty message when no NGO is verified', () => {
    renderWithIntl(<VerifiedNgoList verifiedNgos={[]} revoke={makeRevoke()} />);

    expect(screen.getByRole('heading', { name: 'Verified NGOs' })).toBeInTheDocument();
    expect(screen.getByText('No verified NGOs.')).toBeInTheDocument();
  });

  it('asks for confirmation before revoking', () => {
    const revoke = makeRevoke();
    renderWithIntl(<VerifiedNgoList verifiedNgos={[ngo]} revoke={revoke} />);

    expect(screen.getByRole('heading', { name: 'Alpha NGO' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Confirm Revoke' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Revoke' }));
    expect(revoke.setRevokeConfirmId).toHaveBeenCalledWith('ngo-1');
    expect(revoke.handleRevoke).not.toHaveBeenCalled();
  });

  it('revokes only after the confirm button is pressed', () => {
    const revoke = makeRevoke({ revokeConfirmId: 'ngo-1' });
    renderWithIntl(<VerifiedNgoList verifiedNgos={[ngo]} revoke={revoke} />);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Revoke' }));
    expect(revoke.handleRevoke).toHaveBeenCalledWith(ngo);
  });

  it('backs out of the confirmation with Cancel', () => {
    const revoke = makeRevoke({ revokeConfirmId: 'ngo-1' });
    renderWithIntl(<VerifiedNgoList verifiedNgos={[ngo]} revoke={revoke} />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(revoke.setRevokeConfirmId).toHaveBeenCalledWith(null);
    expect(revoke.handleRevoke).not.toHaveBeenCalled();
  });
});
