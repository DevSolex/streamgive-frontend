'use client';

import { useTranslations } from 'next-intl';

export const CREATE_STREAM_STEPS = ['review', 'approve', 'sign', 'confirm'] as const;

export type CreateStreamStep = (typeof CREATE_STREAM_STEPS)[number];

const LABEL_KEYS = {
  review: 'stepReview',
  approve: 'stepApprove',
  sign: 'stepSign',
  confirm: 'stepConfirm',
} as const;

const STATUS_KEYS = {
  done: 'stepStatusDone',
  current: 'stepStatusCurrent',
  failed: 'stepStatusFailed',
  upcoming: 'stepStatusUpcoming',
} as const;

type StepStatus = keyof typeof STATUS_KEYS;

const MARKER_CLASSES: Record<StepStatus, string> = {
  done: 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-black',
  current: 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-300',
  failed: 'border-red-600 bg-red-600 text-white dark:border-red-400 dark:bg-red-400 dark:text-black',
  upcoming: 'border-gray-300 text-gray-500 dark:border-gray-700 dark:text-gray-400',
};

/**
 * Shows where a stream creation is: review, approve, sign, confirm. The
 * current step is marked with aria-current and announced politely; a failed
 * step is announced as an alert, so a screen reader user hears which step
 * went wrong.
 */
export function CreateStreamSteps({
  current,
  failed = false,
}: {
  current: CreateStreamStep;
  failed?: boolean;
}) {
  const t = useTranslations('CreateStreamForm');
  const currentIndex = CREATE_STREAM_STEPS.indexOf(current);
  const total = CREATE_STREAM_STEPS.length;
  const announcement = t(failed ? 'stepFailedAnnouncement' : 'stepAnnouncement', {
    current: currentIndex + 1,
    total,
    name: t(LABEL_KEYS[current]),
  });

  return (
    <div>
      <ol aria-label={t('stepsLabel')} className="flex items-center gap-3 text-sm">
        {CREATE_STREAM_STEPS.map((step, index) => {
          const status: StepStatus =
            index < currentIndex
              ? 'done'
              : index > currentIndex
                ? 'upcoming'
                : failed
                  ? 'failed'
                  : 'current';

          return (
            <li
              key={step}
              aria-current={index === currentIndex ? 'step' : undefined}
              className="flex items-center gap-2"
            >
              <span
                aria-hidden="true"
                className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-medium ${MARKER_CLASSES[status]}`}
              >
                {status === 'done' ? '✓' : status === 'failed' ? '!' : index + 1}
              </span>
              <span className={status === 'upcoming' ? 'text-gray-500 dark:text-gray-400' : 'font-medium'}>
                {t(LABEL_KEYS[step])}
              </span>
              <span className="sr-only">{t(STATUS_KEYS[status])}</span>
            </li>
          );
        })}
      </ol>
      <p role={failed ? 'alert' : 'status'} className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
