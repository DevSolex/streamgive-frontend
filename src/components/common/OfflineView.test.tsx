import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithIntl } from '@/test/renderWithIntl';

import { OfflineView } from './OfflineView';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('OfflineView', () => {
  it('tells the visitor they are offline', () => {
    renderWithIntl(<OfflineView />);

    expect(screen.getByRole('heading', { level: 1, name: 'You are offline' })).toBeInTheDocument();
    expect(screen.getByText(/lost your internet connection/)).toBeInTheDocument();
  });

  it('reloads the page when Try again is clicked', async () => {
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    const user = userEvent.setup();
    renderWithIntl(<OfflineView />);

    const retry = screen.getByRole('button', { name: 'Try again' });
    expect(retry).toHaveAttribute('type', 'button');
    await user.click(retry);

    expect(reload).toHaveBeenCalledTimes(1);
  });
});
