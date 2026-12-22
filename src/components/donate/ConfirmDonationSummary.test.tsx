import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { formatDateTime } from '@/lib/format';

import { ConfirmDonationSummary } from './ConfirmDonationSummary';
import { renderWithLocale as render } from '../../../test/renderWithLocale';

const END_DATE = new Date('2030-01-15T12:00:00Z');

function setup(overrides: Partial<React.ComponentProps<typeof ConfirmDonationSummary>> = {}) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  render(
    <ConfirmDonationSummary
      ngoLabel="Test NGO"
      tokenLabel="XLM"
      amount="100 XLM"
      rateRaw={1000000n}
      decimals={7}
      durationLabel="30 days"
      effectiveEndDate={END_DATE}
      networkMismatch={false}
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...overrides}
    />,
  );
  return { onConfirm, onCancel };
}

describe('ConfirmDonationSummary', () => {
  it('shows the amount, rate, duration and end date', () => {
    setup();

    expect(screen.getByRole('dialog', { name: 'Confirm your stream' })).toBeInTheDocument();
    expect(screen.getByText('Test NGO')).toBeInTheDocument();
    expect(screen.getByText('100 XLM')).toBeInTheDocument();
    expect(screen.getByText('0.1000000 / second')).toBeInTheDocument();
    expect(screen.getByText('30 days')).toBeInTheDocument();
    expect(screen.getByText(formatDateTime(END_DATE.toISOString(), 'en'))).toBeInTheDocument();
  });

  it('shows a dash when there is no rate', () => {
    setup({ rateRaw: null });

    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('calls onConfirm and onCancel from the two buttons', async () => {
    const user = userEvent.setup();
    const { onConfirm, onCancel } = setup();

    await user.click(screen.getByRole('button', { name: 'Confirm & Sign' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('cancels on Escape', async () => {
    const user = userEvent.setup();
    const { onCancel } = setup();

    await user.keyboard('{Escape}');

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables confirm and shows an alert on a network mismatch', () => {
    setup({ networkMismatch: true });

    expect(screen.getByRole('button', { name: 'Confirm & Sign' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
    expect(screen.getByRole('alert')).toHaveTextContent(/wrong network/);
  });
});
