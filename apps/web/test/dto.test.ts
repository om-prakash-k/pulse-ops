import { describe, expect, it } from 'vitest';
import {
  deserializeInsights,
  deserializeServiceTrends,
  deserializeSummary,
  deserializeTrends,
  serializeUsageParams,
} from '../src/service/dto/usageDto';
import {
  deserializeQualityRecords,
  deserializeSnapshot,
} from '../src/service/dto/snapshotDto';
import { day, insightDto, meta, metrics } from './fixtures';

describe.concurrent('usage DTOs', () => {
  it('maps the summary and converts meta dates to UTC dates', () => {
    const { data, meta: selection } = deserializeSummary({
      data: metrics,
      meta,
    });
    expect(data.requests).toBe(44_133_921);
    expect(selection.from?.toISOString()).toBe('2026-10-01T00:00:00.000Z');
    expect(selection.excludedRecordCount).toBe(3);
  });

  it('sorts daily trends by date', () => {
    const { data } = deserializeTrends({
      data: [day('2026-10-26'), day('2026-10-25')],
      meta,
    });
    expect(data.map(({ date }) => date.toISOString().slice(0, 10))).toEqual([
      '2026-10-25',
      '2026-10-26',
    ]);
  });

  it('maps per-service trends', () => {
    const { data } = deserializeServiceTrends({
      data: [
        { serviceId: 'search', days: [day('2026-10-02'), day('2026-10-01')] },
      ],
      meta,
    });
    expect(data[0]?.days[0]?.date.getUTCDate()).toBe(1);
  });

  it('maps insight windows to dates and keeps thresholds', () => {
    const { data } = deserializeInsights({ data: [insightDto()], meta });
    expect(data[0]?.currentWindow.from.toISOString()).toBe(
      '2026-10-26T00:00:00.000Z',
    );
    expect(data[0]?.threshold).toEqual({ warning: 0.5, critical: 1 });
  });

  it('rejects a payload that does not match the contract', () => {
    expect(() =>
      deserializeSummary({ data: { ...metrics, requests: -1 }, meta }),
    ).toThrow();
    expect(() =>
      deserializeInsights({
        data: [insightDto({ reason: 'cpu' as never })],
        meta,
      }),
    ).toThrow();
  });

  it('sends only the filters that are set', () => {
    expect(
      serializeUsageParams(
        { service: null, from: '2026-10-01', to: null, search: '  pay ' },
        { sortBy: 'errorRate', sortOrder: 'asc' },
      ),
    ).toEqual({
      from: '2026-10-01',
      search: 'pay',
      sortBy: 'errorRate',
      sortOrder: 'asc',
    });
    expect(
      serializeUsageParams({ service: null, from: null, to: null, search: '' }),
    ).toEqual({});
  });
});

describe.concurrent('snapshot DTOs', () => {
  const snapshot = {
    from: '2026-10-01',
    to: '2026-10-30',
    dateCount: 30,
    rawRecordCount: 241,
    excludedRecordCount: 3,
    exactDuplicateCount: 1,
    conflictGroupCount: 1,
    missingP95Count: 2,
    invalidCostCount: 1,
    sha256: 'b819e48538d09905f4a7a8b7c9cafab2da390ae0dc642480c698ec87220412c3',
    loadedAt: '2026-12-05T01:43:00.000Z',
  };

  it('maps the snapshot summary', () => {
    const model = deserializeSnapshot({ data: snapshot });
    expect(model.rawRecordCount).toBe(241);
    expect(model.loadedAt.toISOString()).toBe(snapshot.loadedAt);
  });

  it('rejects a malformed checksum', () => {
    expect(() =>
      deserializeSnapshot({ data: { ...snapshot, sha256: 'nope' } }),
    ).toThrow();
  });

  it('maps audit rows to camelCase and keeps raw values', () => {
    const records = deserializeQualityRecords({
      data: {
        duplicates: [],
        conflicts: [
          {
            date: '2026-10-19',
            serviceId: 'payments-api',
            records: [
              {
                date: '2026-10-19',
                service: 'Payments-API',
                region: 'ap-south-1',
                requests: 588_035,
                errors: 737,
                p95_ms: null,
                cost_usd: -1,
              },
            ],
          },
        ],
      },
    });
    expect(records.conflicts[0]?.records[0]).toMatchObject({
      sourceService: 'Payments-API',
      p95Ms: null,
      costUsd: -1,
    });
  });
});
