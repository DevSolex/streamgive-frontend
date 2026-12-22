import { describe, expect, it } from 'vitest';

import { calculateMaxSpendable, calculateStreamRate } from './streamCalculations';

describe('calculateStreamRate', () => {
  it('divides an even deposit across the duration with no leftover', () => {
    expect(calculateStreamRate(1000n, 10)).toEqual({
      rateRaw: 100n,
      isRateValid: true,
      effectiveStreamedRaw: 1000n,
      leftoverRaw: 0n,
    });
  });

  it('reports the remainder when the deposit does not divide evenly', () => {
    expect(calculateStreamRate(1005n, 10)).toEqual({
      rateRaw: 100n,
      isRateValid: true,
      effectiveStreamedRaw: 1000n,
      leftoverRaw: 5n,
    });
  });

  it('treats a zero deposit as an invalid rate', () => {
    expect(calculateStreamRate(0n, 10)).toEqual({
      rateRaw: 0n,
      isRateValid: false,
      effectiveStreamedRaw: 0n,
      leftoverRaw: 0n,
    });
  });

  it('treats a deposit smaller than the duration as an invalid rate', () => {
    const result = calculateStreamRate(5n, 10);
    expect(result.rateRaw).toBe(0n);
    expect(result.isRateValid).toBe(false);
    expect(result.leftoverRaw).toBe(5n);
  });

  it('returns nulls when there is no deposit', () => {
    expect(calculateStreamRate(null, 10)).toEqual({
      rateRaw: null,
      isRateValid: false,
      effectiveStreamedRaw: null,
      leftoverRaw: null,
    });
  });

  it('handles very large amounts without losing precision', () => {
    const deposit = 10n ** 30n + 7n;
    const duration = 86400;
    const result = calculateStreamRate(deposit, duration);

    expect(result.rateRaw).toBe(deposit / BigInt(duration));
    expect(result.isRateValid).toBe(true);
    expect(result.effectiveStreamedRaw! + result.leftoverRaw!).toBe(deposit);
  });
});

describe('calculateMaxSpendable', () => {
  it('returns null when the balance is unknown', () => {
    expect(calculateMaxSpendable(null, true, 100n)).toBeNull();
  });

  it('returns the full balance for a non-native token', () => {
    expect(calculateMaxSpendable('500', false, 100n)).toBe(500n);
  });

  it('holds back the reserve for the native token', () => {
    expect(calculateMaxSpendable('500', true, 100n)).toBe(400n);
  });

  it('returns zero when the native balance does not cover the reserve', () => {
    expect(calculateMaxSpendable('100', true, 100n)).toBe(0n);
    expect(calculateMaxSpendable('0', true, 100n)).toBe(0n);
  });

  it('handles very large balances', () => {
    expect(calculateMaxSpendable((10n ** 30n).toString(), true, 10n ** 7n)).toBe(10n ** 30n - 10n ** 7n);
  });
});
