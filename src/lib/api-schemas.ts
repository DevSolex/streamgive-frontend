// Runtime checks for the backend's JSON, run at the API boundary so a changed
// response shape fails once, at the route, instead of breaking unrelated code.

import { APPLICATION_STATUSES, STREAM_STATUSES } from './status';

/** Thrown when a response does not match the shape the app expects. */
export class ApiSchemaError extends Error {
  route: string;
  constructor(route: string, detail: string) {
    super(`Unexpected response from ${route}: ${detail}`);
    this.name = 'ApiSchemaError';
    this.route = route;
  }
}

class Mismatch extends Error {}

type Parser<T> = (value: unknown, path: string) => T;

function describe(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function fail(path: string, expected: string, value: unknown): never {
  throw new Mismatch(`${path} should be ${expected}, got ${describe(value)}`);
}

const string: Parser<string> = (v, path) => (typeof v === 'string' ? v : fail(path, 'a string', v));
const number: Parser<number> = (v, path) => (typeof v === 'number' ? v : fail(path, 'a number', v));
const boolean: Parser<boolean> = (v, path) =>
  typeof v === 'boolean' ? v : fail(path, 'a boolean', v);

function oneOf<T extends string>(allowed: readonly T[]): Parser<T> {
  return (v, path) =>
    typeof v === 'string' && (allowed as readonly string[]).includes(v)
      ? (v as T)
      : fail(path, `one of ${allowed.join(', ')}`, v);
}

/** Accepts a missing field or null, otherwise defers to `inner`. */
function optional<T>(inner: Parser<T>): Parser<T | null | undefined> {
  return (v, path) => (v === undefined || v === null ? v : inner(v, path));
}

function array<T>(inner: Parser<T>): Parser<T[]> {
  return (v, path) =>
    Array.isArray(v) ? v.map((item, i) => inner(item, `${path}[${i}]`)) : fail(path, 'an array', v);
}

// Checks each listed field and passes the original object through, so extra
// fields the backend adds later do not break anything.
function object<T>(shape: { [K in keyof T]-?: Parser<T[K]> }): Parser<T> {
  return (v, path) => {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) {
      return fail(path, 'an object', v);
    }
    for (const [key, parse] of Object.entries(shape) as [string, Parser<unknown>][]) {
      parse((v as Record<string, unknown>)[key], `${path}.${key}`);
    }
    return v as T;
  };
}

/** Runs `parser` on `json`, turning a mismatch into one error that names the route. */
export function parseResponse<T>(route: string, parser: Parser<T>, json: unknown): T {
  try {
    return parser(json, 'response');
  } catch (err) {
    if (err instanceof Mismatch) throw new ApiSchemaError(route, err.message);
    throw err;
  }
}

const ngoFields = {
  id: string,
  ownerAddress: string,
  name: string,
  verified: boolean,
  verifiedAt: optional(string),
  verificationExpiresAt: optional(string),
  createdAt: string,
  updatedAt: string,
};

export const ngoSchema = object(ngoFields);
export const ngosSchema = array(ngoSchema);

export const ngoProfileSchema = object({
  ...ngoFields,
  description: optional(string),
  website: optional(string),
  country: optional(string),
  stats: object({
    totalCommitted: string,
    totalWithdrawn: string,
    activeStreamCount: number,
    donorCount: number,
  }),
});

export const streamsSchema = array(
  object({
    id: string,
    onChainId: string,
    tokenAddress: string,
    rate: string,
    balance: string,
    withdrawn: string,
    status: oneOf(STREAM_STATUSES),
    createdAt: string,
    updatedAt: string,
    startsAt: optional(string),
    memo: optional(string),
    donor: object({ address: string }),
    ngo: object({ id: string, name: string, ownerAddress: string }),
  }),
);

export const withdrawalsSchema = array(
  object({ id: string, streamId: string, amount: string, createdAt: string }),
);

export const applicationStatusSchema = object({
  status: oneOf(APPLICATION_STATUSES),
  reviewNote: optional(string),
});
