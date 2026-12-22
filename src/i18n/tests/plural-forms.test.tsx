import { screen } from '@testing-library/react';
import { useTranslations } from 'next-intl';
import { describe, expect, it } from 'vitest';

import { renderWithIntl } from '@/test/renderWithIntl';

type Locale = 'en' | 'es';

/** Renders one message with a count, the way a page would. */
function Probe({ namespace, messageKey, count }: { namespace: string; messageKey: string; count: number }) {
  const t = useTranslations(namespace);
  return <p data-testid="out">{t(messageKey, { count })}</p>;
}

function render(locale: Locale, namespace: string, messageKey: string, count: number) {
  const { unmount } = renderWithIntl(
    <Probe namespace={namespace} messageKey={messageKey} count={count} />,
    locale,
  );
  const text = screen.getByTestId('out').textContent;
  unmount();
  return text;
}

// English and Spanish both use `one` for exactly 1 and `other` for 0, 2 and 1000.
const COUNTS = [0, 1, 2, 1000] as const;
const formFor = (count: number) => (count === 1 ? 0 : 1);

/** Messages where the count is only used to pick a word: [singular, plural]. */
const WORDS: Record<Locale, Record<string, Record<string, [string, string]>>> = {
  en: {
    Dashboard: {
      totalStreams: ['Total stream', 'Total streams'],
      activeStreams: ['Active stream', 'Active streams'],
      ngosSupported: ['NGO supported', 'NGOs supported'],
    },
    NgoProfile: {
      activeStreams: ['Active stream', 'Active streams'],
      donors: ['Donor', 'Donors'],
    },
  },
  es: {
    Dashboard: {
      totalStreams: ['Flujo total', 'Flujos totales'],
      activeStreams: ['Flujo activo', 'Flujos activos'],
      ngosSupported: ['ONG apoyada', 'ONG apoyadas'],
    },
    NgoProfile: {
      activeStreams: ['Flujo activo', 'Flujos activos'],
      donors: ['Donante', 'Donantes'],
    },
  },
};

/** Duration messages that print the number with `#`: [singular, plural]. */
const DURATIONS: Record<string, Record<Locale, [string, string]>> = {
  secondsRemaining: { en: ['second', 'seconds'], es: ['segundo', 'segundos'] },
  minutesRemaining: { en: ['minute', 'minutes'], es: ['minuto', 'minutos'] },
  hoursRemaining: { en: ['hour', 'hours'], es: ['hora', 'horas'] },
  daysRemaining: { en: ['day', 'days'], es: ['día', 'días'] },
};

const durationText = (locale: Locale, count: number, word: string) => {
  const number = new Intl.NumberFormat(locale).format(count);
  return locale === 'en' ? `~${number} ${word} remaining` : `Quedan ~${number} ${word}`;
};

describe.each(['en', 'es'] as const)('plural forms (%s)', (locale) => {
  for (const [namespace, messages] of Object.entries(WORDS[locale])) {
    for (const [messageKey, forms] of Object.entries(messages)) {
      it.each(COUNTS)(`${namespace}.${messageKey} with %i`, (count) => {
        expect(render(locale, namespace, messageKey, count)).toBe(forms[formFor(count)]);
      });
    }
  }

  for (const [messageKey, byLocale] of Object.entries(DURATIONS)) {
    it.each(COUNTS)(`Dashboard.${messageKey} with %i`, (count) => {
      const word = byLocale[locale][formFor(count)];
      expect(render(locale, 'Dashboard', messageKey, count)).toBe(
        durationText(locale, count, word),
      );
    });
  }
});
