# 03 — Data Model, Quality Rules, Metrics and API Contracts

## 1. Source dataset

Source URL: `https://hiring.safeai.global/datasets/service-usage.json`

The inspected source is a JSON array of daily service-usage records. Fields:

```json
{
  "date": "2026-10-01",
  "service": "auth-api",
  "region": "ap-south-1",
  "requests": 179502,
  "errors": 263,
  "p95_ms": 89,
  "cost_usd": 39.13
}
```

Field definitions:
- `date`: ISO calendar date (`YYYY-MM-DD`).
- `service`: source service identifier; casing is not fully consistent.
- `region`: region identifier.
- `requests`: request count.
- `errors`: error count.
- `p95_ms`: P95 latency in milliseconds; may be `null`.
- `cost_usd`: cost in USD; at least one negative value exists and must be treated as invalid for cost aggregation.

The dataset spans 2026-10-01 through 2026-10-30 and represents eight intended services.

Canonical service IDs observed:
- `auth-api`
- `payments-api`
- `search`
- `notifications`
- `reports`
- `media-resize`
- `web-gateway`
- `ledger`

## 2. Known source anomalies to explicitly handle

The inspected source includes:
1. An exact duplicate `payments-api` record on `2026-10-12`.
2. A casing variant `Payments-API` on `2026-10-19` with values materially different from the normal `payments-api` record for that date. Do not assume it is a harmless casing-only duplicate or reassign it to another service.
3. Missing `p95_ms` values (for example, `media-resize` on `2026-10-05` and `auth-api` on `2026-10-15`).
4. A negative `cost_usd` value for `search` on `2026-10-09`.
5. A `ledger` record for `2026-10-25` appears later in the source array, out of chronological order. Sort by date for calculations and display.
6. The `search` service shows a marked deterioration in later dates, including rising errors and P95 latency. The exact insight should be calculated from records, not hard-coded.

These are data-quality observations, not reasons to edit the source JSON.

## 3. Raw and normalized model

Preserve raw records and derive a normalized internal model.

```ts
type RawUsageRecord = {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  p95_ms: number | null;
  cost_usd: number;
};

type UsageRecord = {
  date: string;
  serviceId: string;
  region: string;
  requests: number;
  errors: number;
  p95Ms: number | null;
  costUsd: number;
};
```

Use an explicit mapper. Do not implement a generic recursive snake_case/camelCase converter for this small fixed schema.

## 4. Data-quality pipeline

Required order:

1. Read the original JSON without mutation.
2. Validate the root array and each field with Zod.
3. Validate dates, non-negative integer request/error counts, and numeric/null latency.
4. Normalize service identifiers using trim + lowercase and an explicit canonical allowlist.
5. Preserve original service value for audit display.
6. Remove only byte/value-equivalent exact duplicate records after normalisation policy is clearly defined. Record duplicate count.
7. Detect conflicting records sharing normalized `(date, serviceId)` keys.
8. Quarantine ambiguous conflicting key groups from trusted aggregates rather than silently choosing one record. Keep both raw records visible in the quality report.
9. Treat missing latency as `null`, never zero.
10. Exclude negative cost from valid cost totals and report it as invalid. Do not convert it to a positive value.
11. Sort records by date for trend calculations.
12. Expose quality metadata alongside aggregate results.

Important: a case-normalised key collision is not automatically an exact duplicate. The `2026-10-19` Payments-API anomaly must be flagged and not silently counted twice or reassigned.

If the agent proposes a different conflict policy, it must explain the trade-off, preserve raw records and add tests before using it.

## 5. Metric definitions

All definitions must be implemented once in backend services and reused by all endpoints.

### Total requests
`sum(requests)` across trusted, in-scope records after data-quality exclusions.

### Total errors
`sum(errors)` across the same trusted records.

### Weighted error rate
`sum(errors) / sum(requests) * 100`

Do not average daily or per-service error-rate percentages. Weighted aggregation is the correct overall rate when denominators differ.

### P95 latency
The dataset contains daily P95 measurements. It does not contain raw request latency samples, so a mathematically correct combined P95 across services/days cannot be calculated from these records.

For an overall KPI, use the **mean of available daily P95 values** only if clearly labelled “Mean daily P95” (or equivalent), and explain that it is not a combined global P95. Ignore null values and show the coverage count/percentage. Alternatively, use the median of daily P95 values if chosen and documented. Do not label either as “overall P95”.

For a selected service, display daily P95 trend and a clearly labelled mean/median over the selected period.

### Cost
Sum only valid non-negative cost records included by the conflict policy. Show currency as USD. Display a data-quality note if invalid cost records were excluded.

### Comparisons and deltas
- Compare selected date window with an immediately preceding window of equal duration only if sufficient data exists.
- State comparison period and direction.
- If baseline is zero/missing or data coverage is inadequate, show “Not enough data” instead of infinity or fabricated percentage.
- Do not infer causality from correlation.

## 6. Search, filters and sorting

Supported filters:
- `service`: canonical service ID; optional.
- `from`: inclusive ISO date; optional.
- `to`: inclusive ISO date; optional.
- `region`: region ID; optional if implemented.
- `search`: case-insensitive text; optional.
- `sortBy`: allowed service-table metric; optional.
- `sortOrder`: `asc` or `desc`; optional.

Validate date format and `from <= to`. Reject unsupported sort keys and invalid service IDs with a consistent 400 response. Define whether search applies to service IDs and regions; avoid vague “search everything” behaviour.

All dashboard widgets must use the same filter context. If a chart intentionally ignores one filter, state that in its title/help text.

## 7. API design

Use versioned routes under `/api/v1`.

Suggested endpoints:
- `GET /api/v1/summary`
- `GET /api/v1/usage/trends`
- `GET /api/v1/services`
- `GET /api/v1/insights`
- `GET /api/v1/quality`
- `GET /health`

Keep endpoints small and purpose-specific. If one endpoint can provide the initial dashboard payload without excessive complexity, a combined overview endpoint is acceptable. Avoid creating endpoints that only wrap a single trivial property.

### Query parameter examples

```text
GET /api/v1/summary?service=search&from=2026-10-01&to=2026-10-30
GET /api/v1/usage/trends?service=search&from=2026-10-01&to=2026-10-30
GET /api/v1/services?search=pay&sortBy=requests&sortOrder=desc
GET /api/v1/insights?from=2026-10-01&to=2026-10-30
```

### Response conventions

Use consistent JSON envelopes, for example:

```json
{
  "data": {},
  "meta": {
    "from": "2026-10-01",
    "to": "2026-10-30",
    "service": null,
    "excludedRecordCount": 0
  }
}
```

Errors should have a stable shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The date range is invalid.",
    "details": []
  }
}
```

Do not expose stack traces or internal filesystem paths in production responses.

## 8. Insight rules

Insights must be deterministic, explainable and generated from the filtered data. Do not use an LLM to invent insights.

Recommended rules:
- Compare recent window (e.g. latest 5 available days) against preceding comparable window.
- Detect material increases in error rate and/or P95 latency.
- Require a minimum request volume before raising an error-rate alert.
- Use thresholds defined in one config/constants file.
- Include service, metric, current value, baseline, percentage/absolute change, window and severity.
- Distinguish “degraded” from “insufficient data”.
- Avoid alerting on a single missing P95 value.
- Do not hard-code “Search is deteriorating”; compute it from the records.

The thresholds are product heuristics, not universal SRE standards. Document them and make them easy to tune.

## 9. Data-quality output

At minimum expose:
- Total raw records.
- Exact duplicates detected.
- Conflicting key groups.
- Missing P95 count.
- Invalid cost count.
- Records excluded from trusted aggregates.
- Source date coverage.
- Last source load time/checksum if available.

Do not present a single “98.2% quality” number unless a transparent formula is defined and defensible. Prefer separate counts and coverage indicators.

## 10. API and data tests to add in the final testing sprint

- Valid record parses.
- Invalid date / negative request / errors greater than requests are handled according to documented policy.
- Exact duplicate is not double-counted.
- Case-normalised conflicting records are detected.
- Missing P95 remains null and does not distort latency metrics.
- Negative cost is excluded and reported.
- Out-of-order records are sorted by date.
- Weighted error rate is calculated from summed numerator/denominator.
- Date and service filters are correct.
- Invalid query parameters return 400.
- Insight output is deterministic and includes evidence.
