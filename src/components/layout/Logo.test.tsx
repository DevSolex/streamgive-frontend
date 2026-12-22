import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithIntl } from '@/test/renderWithIntl';

import { Header } from './Header';
import { Logo } from './Logo';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock('@/components/wallet/WalletProvider', () => ({
  useWallet: () => ({
    address: null,
    connecting: false,
    connect: vi.fn(),
    disconnect: vi.fn(),
    signTransaction: vi.fn(),
    signMessage: vi.fn(),
    networkMismatch: false,
  }),
}));

describe('Logo', () => {
  it('is decorative, so it adds nothing to the name of the link around it', () => {
    const { container } = render(<Logo className="h-5 w-auto" />);
    const svg = container.querySelector('svg');

    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
    expect(svg).toHaveClass('h-5', 'w-auto');
  });

  it('sits inside a home link that has an accessible name', () => {
    renderWithIntl(<Header />);

    const home = screen.getByRole('link', { name: 'StreamGive' });
    expect(home).toHaveAttribute('href', '/');
    expect(home.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
