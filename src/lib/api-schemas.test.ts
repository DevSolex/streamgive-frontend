import { describe, expect, it } from 'vitest';

import {
  ApiSchemaError,
  ngoProfileSchema,
  ngosSchema,
  parseResponse,
  streamsSchema,
} from './api-schemas';

const ngo = {
  id: 'ngo-1',
  ownerAddress: 'GABC',
  name: 'Test NGO',
  verified: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const stream = {
  id: 's1',
  onChainId: '1',
  tokenAddress: 'CABC',
  rate: '10',
  balance: '100',
  withdrawn: '0',
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  donor: { address: 'GDON' },
  ngo: { id: 'ngo-1', name: 'Test NGO', ownerAddress: 'GABC' },
};

describe('parseResponse', () => {
  it('returns a matching response unchanged', () => {
    expect(parseResponse('/ngos', ngosSchema, [ngo])).toEqual([ngo]);
    expect(parseResponse('/streams', streamsSchema, [stream])).toEqual([stream]);
  });

  it('names the route and field when a field is missing', () => {
    const { name: _name, ...missing } = ngo;
    expect(() => parseResponse('/ngos', ngosSchema, [missing])).toThrow(ApiSchemaError);
    expect(() => parseResponse('/ngos', ngosSchema, [missing])).toThrow(
      'Unexpected response from /ngos: response[0].name should be a string, got undefined',
    );
  });

  it('names the route and field when a field has the wrong type', () => {
    const wrong = { ...ngo, stats: { totalCommitted: 1, totalWithdrawn: '0', activeStreamCount: 0, donorCount: 0 } };
    expect(() => parseResponse('/ngos/ngo-1', ngoProfileSchema, wrong)).toThrow(
      'Unexpected response from /ngos/ngo-1: response.stats.totalCommitted should be a string, got number',
    );
    expect(() => parseResponse('/streams', streamsSchema, [{ ...stream, status: 'DONE' }])).toThrow(
      /\/streams: response\[0\]\.status should be one of ACTIVE, PAUSED, CANCELLED/,
    );
  });
});
