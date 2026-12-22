import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RatePreview } from './RatePreview';
import { renderWithLocale as render } from '../../../test/renderWithLocale';

describe('RatePreview', () => {
  it('shows the per-second rate for a valid input', () => {
    render(
      <RatePreview
        isAmountValid
        isRateValid
        rateRaw={1000000n}
        effectiveStreamedRaw={600000000n}
        leftoverRaw={0n}
        decimals={7}
      />,
    );

    expect(screen.getByText(/roughly 0\.1000000 per second/)).toBeInTheDocument();
    expect(screen.queryByText(/stays in the stream's balance/)).not.toBeInTheDocument();
  });

  it('shows the leftover notice when the deposit does not divide evenly', () => {
    render(
      <RatePreview
        isAmountValid
        isRateValid
        rateRaw={1000000n}
        effectiveStreamedRaw={600000000n}
        leftoverRaw={5n}
        decimals={7}
      />,
    );

    expect(screen.getByText(/of your deposit will stream out at this rate/)).toBeInTheDocument();
  });

  it('shows nothing for an incomplete input', () => {
    const { container } = render(
      <RatePreview
        isAmountValid={false}
        isRateValid={false}
        rateRaw={null}
        effectiveStreamedRaw={null}
        leftoverRaw={null}
        decimals={7}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('warns when the amount is too small to stream', () => {
    render(
      <RatePreview
        isAmountValid
        isRateValid={false}
        rateRaw={0n}
        effectiveStreamedRaw={0n}
        leftoverRaw={10n}
        decimals={7}
      />,
    );

    expect(screen.getByText(/too small to stream/)).toBeInTheDocument();
    expect(screen.queryByText(/roughly/)).not.toBeInTheDocument();
  });
});
