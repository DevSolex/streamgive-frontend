import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError, getApplicationStatus, submitNgoApplication } from '@/lib/api';
import { renderWithIntl } from '@/test/renderWithIntl';

const OWNER_ADDRESS = 'G' + 'A'.repeat(55);

const { wallet, register, signAndSend } = vi.hoisted(() => ({
  wallet: {
    address: null as string | null,
    connecting: false,
    connect: vi.fn(),
  },
  register: vi.fn(),
  signAndSend: vi.fn(),
}));

vi.mock('@/components/wallet/WalletProvider', () => ({
  useWallet: () => wallet,
}));

vi.mock('@/components/layout/Header', () => ({ Header: () => null }));
vi.mock('@/components/layout/Footer', () => ({ Footer: () => null }));

vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return { ...actual, submitNgoApplication: vi.fn(), getApplicationStatus: vi.fn() };
});

vi.mock('@/lib/ngoRegistryClient', () => ({
  useNgoRegistryClient: () => ({ client: { register }, ready: true }),
}));

import ApplyPage from './page';

// A rejected submit must never cost the applicant what they typed.
describe('ApplyPage keeps the typed values after a failed submit', () => {
  beforeEach(() => {
    wallet.address = OWNER_ADDRESS;
    wallet.connecting = false;
    register.mockReset().mockResolvedValue({ signAndSend });
    signAndSend.mockReset().mockResolvedValue(undefined);
    vi.mocked(submitNgoApplication).mockReset();
    vi.mocked(getApplicationStatus).mockReset().mockResolvedValue(null);
  });

  it.each([
    ['a validation error', new ApiError('Invalid input (contactEmail: Invalid email)', 400), /Invalid input/],
    ['a conflict', new ApiError('pending', 409), /already pending review/i],
    ['a network failure', new TypeError('Failed to fetch'), /Something went wrong/],
  ])('after %s', async (_label, failure, message) => {
    vi.mocked(submitNgoApplication).mockRejectedValue(failure);
    const user = userEvent.setup();
    renderWithIntl(<ApplyPage />);

    await user.type(screen.getByLabelText('Organization name'), 'Community Garden');
    await user.type(screen.getByRole('textbox', { name: /^Description/ }), 'A local garden.');
    await user.type(screen.getByLabelText('Contact email'), 'garden@example.org');
    await user.type(screen.getByLabelText('Website (optional)'), 'https://garden.example.org');
    await user.type(screen.getByLabelText('Country (optional)'), 'Nigeria');
    await user.click(screen.getByRole('button', { name: 'Submit application' }));

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText('Organization name')).toHaveValue('Community Garden');
    expect(screen.getByRole('textbox', { name: /^Description/ })).toHaveValue('A local garden.');
    expect(screen.getByLabelText('Contact email')).toHaveValue('garden@example.org');
    expect(screen.getByLabelText('Website (optional)')).toHaveValue('https://garden.example.org');
    expect(screen.getByLabelText('Country (optional)')).toHaveValue('Nigeria');
    expect(screen.getByRole('button', { name: 'Submit application' })).toBeEnabled();
  });
});
