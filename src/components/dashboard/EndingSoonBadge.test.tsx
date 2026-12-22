import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ENDING_SOON_DAYS, isEndingSoon } from '@/lib/streamEnd';
import { renderWithIntl } from '@/test/renderWithIntl';

import { EndingSoonBadge } from './EndingSoonBadge';

const UPDATED_AT = '2026-01-01T00:00:00.000Z';
const NOW = new Date(UPDATED_AT).getTime();
const RATE = 10n;
const THRESHOLD_SECONDS = BigInt(ENDING_SOON_DAYS * 86_400);

function streamLasting(seconds: bigint) {
  return {
    status: 'ACTIVE' as const,
    balance: (RATE * seconds).toString(),
    rate: RATE.toString(),
    updatedAt: UPDATED_AT,
  };
}

// The dashboard only renders the badge when isEndingSoon says so, so the
// threshold is exercised through the same gate.
function Row({ seconds }: { seconds: bigint }) {
  const endingSoon = isEndingSoon(streamLasting(seconds), ENDING_SOON_DAYS, NOW);
  return <div>{endingSoon && <EndingSoonBadge />}</div>;
}

describe('EndingSoonBadge', () => {
  it('shows the warning text', () => {
    renderWithIntl(<EndingSoonBadge />);

    expect(screen.getByText('Ending soon')).toBeInTheDocument();
  });

  it('appears just inside the threshold', () => {
    renderWithIntl(<Row seconds={THRESHOLD_SECONDS} />);

    expect(screen.getByText('Ending soon')).toBeInTheDocument();
  });

  it('is absent just outside the threshold', () => {
    renderWithIntl(<Row seconds={THRESHOLD_SECONDS + 1n} />);

    expect(screen.queryByText('Ending soon')).not.toBeInTheDocument();
  });
});
