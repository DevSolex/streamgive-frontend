// The one place stream and application statuses are defined. Import the
// unions and predicates from here instead of writing the literals.

export const STREAM_STATUSES = ['ACTIVE', 'PAUSED', 'CANCELLED'] as const;
export type StreamStatus = (typeof STREAM_STATUSES)[number];

export const APPLICATION_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const isActiveStream = (s: { status: StreamStatus }): boolean => s.status === 'ACTIVE';
export const isCancelledStream = (s: { status: StreamStatus }): boolean =>
  s.status === 'CANCELLED';

export const isPendingApplication = (s: { status: ApplicationStatus }): boolean =>
  s.status === 'PENDING';
export const isApprovedApplication = (s: { status: ApplicationStatus }): boolean =>
  s.status === 'APPROVED';
export const isRejectedApplication = (s: { status: ApplicationStatus }): boolean =>
  s.status === 'REJECTED';

/** Makes a switch over a status fail to compile when a new status is added. */
export function assertNever(value: never): never {
  throw new Error(`Unhandled status: ${String(value)}`);
}
