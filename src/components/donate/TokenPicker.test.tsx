import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TokenPicker } from './TokenPicker';
import { renderWithLocale as render } from '../../../test/renderWithLocale';

function setup(overrides: Partial<React.ComponentProps<typeof TokenPicker>> = {}) {
  const onTokenChoiceChange = vi.fn();
  const onCustomTokenChange = vi.fn();
  render(
    <TokenPicker
      tokenChoice="native"
      onTokenChoiceChange={onTokenChoiceChange}
      customToken=""
      onCustomTokenChange={onCustomTokenChange}
      isCustomTokenFormatValid
      isTokenValid={false}
      decimalsLoading={false}
      decimalsError={false}
      {...overrides}
    />,
  );
  return { onTokenChoiceChange, onCustomTokenChange };
}

describe('TokenPicker', () => {
  it('renders all three options with the current choice checked', () => {
    setup({ tokenChoice: 'usdc' });

    expect(screen.getByRole('radio', { name: 'XLM (native)' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'USDC' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Custom asset' })).not.toBeChecked();
  });

  it('reports each option when it is selected', async () => {
    const user = userEvent.setup();
    const { onTokenChoiceChange } = setup({ tokenChoice: 'custom' });

    await user.click(screen.getByRole('radio', { name: 'XLM (native)' }));
    await user.click(screen.getByRole('radio', { name: 'USDC' }));

    expect(onTokenChoiceChange).toHaveBeenNthCalledWith(1, 'native');
    expect(onTokenChoiceChange).toHaveBeenNthCalledWith(2, 'usdc');

    await user.click(screen.getByRole('radio', { name: 'Custom asset' }));
    // Already checked, so the browser does not fire another change event.
    expect(onTokenChoiceChange).toHaveBeenCalledTimes(2);
  });

  it('reports the custom choice when it is selected', async () => {
    const user = userEvent.setup();
    const { onTokenChoiceChange } = setup({ tokenChoice: 'native' });

    await user.click(screen.getByRole('radio', { name: 'Custom asset' }));

    expect(onTokenChoiceChange).toHaveBeenCalledWith('custom');
  });

  it('hides the address input unless the custom option is chosen', () => {
    setup({ tokenChoice: 'native' });

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('passes typed text from the custom address input to the handler', async () => {
    const user = userEvent.setup();
    const { onCustomTokenChange } = setup({ tokenChoice: 'custom' });

    await user.type(screen.getByRole('textbox', { name: /Token contract address/ }), 'C');

    expect(onCustomTokenChange).toHaveBeenCalledWith('C');
  });

  it('flags an invalid custom address', () => {
    setup({ tokenChoice: 'custom', customToken: 'bad', isCustomTokenFormatValid: false });

    const input = screen.getByRole('textbox', { name: /Token contract address/ });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/Must be a Stellar contract address/)).toBeInTheDocument();
  });
});
