import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithIntl } from '@/test/renderWithIntl';

import { CREATE_STREAM_STEPS, CreateStreamSteps, type CreateStreamStep } from './CreateStreamSteps';

const NAMES = ['Review', 'Approve', 'Sign', 'Confirm'];

function item(name: string): HTMLElement {
  const list = screen.getByRole('list', { name: 'Stream creation progress' });
  const found = within(list)
    .getAllByRole('listitem')
    .find((li) => li.textContent?.includes(name));
  if (!found) throw new Error(`No step named ${name}`);
  return found;
}

describe('CreateStreamSteps', () => {
  it('lists the four steps in order', () => {
    renderWithIntl(<CreateStreamSteps current="review" />);

    const list = screen.getByRole('list', { name: 'Stream creation progress' });
    const labels = within(list)
      .getAllByRole('listitem')
      .map((li) => NAMES.find((name) => li.textContent?.includes(name)));

    expect(labels).toEqual(NAMES);
  });

  it.each(CREATE_STREAM_STEPS.map((step, index) => [step, index] as [CreateStreamStep, number]))(
    'marks %s as the current step and announces it',
    (step, index) => {
      renderWithIntl(<CreateStreamSteps current={step} />);

      CREATE_STREAM_STEPS.forEach((other, otherIndex) => {
        const li = item(NAMES[otherIndex]);
        if (otherIndex === index) {
          expect(li).toHaveAttribute('aria-current', 'step');
          expect(li).toHaveTextContent('current step');
        } else {
          expect(li).not.toHaveAttribute('aria-current');
          expect(li).toHaveTextContent(otherIndex < index ? 'completed' : 'not started');
        }
        expect(other).toBeTruthy();
      });

      expect(screen.getByRole('status')).toHaveTextContent(
        `Step ${index + 1} of 4: ${NAMES[index]}`,
      );
    },
  );

  it('marks the step that failed and announces it as an alert', () => {
    renderWithIntl(<CreateStreamSteps current="sign" failed />);

    expect(item('Review')).toHaveTextContent('completed');
    expect(item('Approve')).toHaveTextContent('completed');
    expect(item('Sign')).toHaveAttribute('aria-current', 'step');
    expect(item('Sign')).toHaveTextContent('failed');
    expect(item('Confirm')).toHaveTextContent('not started');
    expect(screen.getByRole('alert')).toHaveTextContent('Step 3 of 4 failed: Sign');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
