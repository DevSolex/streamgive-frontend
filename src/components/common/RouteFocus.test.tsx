import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RouteFocus } from './RouteFocus';

const navigation = vi.hoisted(() => ({ pathname: '/ngos' }));

vi.mock('next/navigation', () => ({
  usePathname: () => navigation.pathname,
}));

function Page({ withHeading = true }: { withHeading?: boolean }) {
  return (
    <>
      <RouteFocus />
      <a href="#main">Skip to content</a>
      <a href="/dashboard">Dashboard</a>
      <main id="main">
        {withHeading && <h1>Page heading</h1>}
        <input aria-label="Search" />
      </main>
    </>
  );
}

beforeEach(() => {
  navigation.pathname = '/ngos';
});

describe('RouteFocus', () => {
  it('leaves focus alone on the first render', () => {
    render(<Page />);

    expect(document.body).toHaveFocus();
  });

  it('moves focus to the main heading after the route changes', () => {
    const { rerender } = render(<Page />);
    screen.getByRole('link', { name: 'Dashboard' }).focus();

    navigation.pathname = '/dashboard';
    rerender(<Page />);

    const heading = screen.getByRole('heading', { name: 'Page heading' });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute('tabindex', '-1');
  });

  it('falls back to the main landmark when the page has no heading', () => {
    const { rerender } = render(<Page withHeading={false} />);

    navigation.pathname = '/dashboard';
    rerender(<Page withHeading={false} />);

    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('does not take focus from a form field', () => {
    const { rerender } = render(<Page />);
    const input = screen.getByRole('textbox', { name: 'Search' });
    input.focus();

    navigation.pathname = '/dashboard';
    rerender(<Page />);

    expect(input).toHaveFocus();
  });

  it('does not interfere with the skip link, which only changes the hash', () => {
    const { rerender } = render(<Page />);
    const skipLink = screen.getByRole('link', { name: 'Skip to content' });
    skipLink.focus();

    // Same pathname: a hash-only change never reaches this component as a
    // new route.
    rerender(<Page />);

    expect(skipLink).toHaveFocus();
  });
});
