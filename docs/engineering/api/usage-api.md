# Usage analytics API

The full contract is in [`openapi.yaml`](openapi.yaml) (OpenAPI 3.1). It lists every endpoint, parameter and schema, with real request and response examples for the success, empty, missing-data and error cases. Open it in Swagger UI or Redoc, or import it into Postman (Import → file) to get a ready-made collection.

## Logging

The API logs with [pino](https://getpino.io) (`apps/api/src/logging/`). Each request writes one line with the method, full path, query, status, duration and request ID. Successes log at `info`, 4xx at `warn` (with the validation reasons), and 5xx at `error` (with the stack, which the client never sees). Headers, cookies and IP addresses are never logged. On Vercel the request ID is Vercel's own `x-vercel-id`, and every response returns it as `x-request-id`.

- Locally, in a terminal, lines are pretty-printed. Everywhere else they are JSON, one per line.
- Set `LOG_LEVEL` (`debug`, `info`, `warn`, `error` or `silent`) to change the level. Tests are silent by default.
- In Vercel: Project → Logs, then filter by path, status or level, or search the request ID.

Start the API with `pnpm dev:api`. The examples use the default port of 3000. In Windows PowerShell, use `pnpm.cmd dev:api` and `curl.exe` if PowerShell resolves the default launchers differently.

```sh
curl -fsS http://localhost:3000/health
curl -fsS http://localhost:3000/api/v1/summary
curl -fsS "http://localhost:3000/api/v1/usage/trends?service=search&from=2026-10-21&to=2026-10-30"
curl -fsS "http://localhost:3000/api/v1/services?sortBy=requests&sortOrder=desc"
curl -fsS "http://localhost:3000/api/v1/services/trends?from=2026-10-01&to=2026-10-07"
curl -fsS "http://localhost:3000/api/v1/insights?service=search"
curl -fsS http://localhost:3000/api/v1/quality
curl -fsS http://localhost:3000/api/v1/quality/records
curl -isS "http://localhost:3000/api/v1/summary?from=2026-10-20&to=2026-10-01"
```

The unfiltered summary should return 44,133,921 requests and 167,073 errors across 238 trusted rows. The final request should return HTTP 400 with `error.code` set to `VALIDATION_ERROR`. See the [data quality report](../data/data-quality.md) for the complete acceptance values.

Analytics responses have `data` and `meta` fields. Optional query parameters are `service`, `region`, `from`, `to`, and `search`. Dates are inclusive calendar dates in YYYY-MM-DD format and default to the source bounds when omitted. Search matches substrings in service IDs and regions without regard to case. Repeated or unknown parameters return HTTP 400.

The service list accepts `sortBy` values `serviceId`, `requests`, `errors`, `errorRate`, `meanDailyP95Ms`, and `costUsd`, plus `sortOrder=asc|desc`. The default is descending requests. Undefined measurements sort last and ties use ascending service ID.

The service trends endpoint returns one date-ordered daily series per service, ordered by service ID. It accepts the same filters, and each series equals the daily trend for that service. It lets the services page draw every sparkline with one request.

The quality endpoint returns source-wide counts, the date range, the checksum and the load time. The quality records endpoint returns the audit rows behind those counts: exact duplicates, and conflict groups with their raw source rows. They are separate because every page needs the summary, but only the data source page needs the rows.

Each insight carries a `threshold` with the `warning` and `critical` increases that apply to it, in the same unit as `change`. An insight with `insufficient_data` also carries a `reason`:

| Reason            | Meaning                                                        |
| ----------------- | -------------------------------------------------------------- |
| `range_too_short` | The selected range is shorter than two 5-day windows.          |
| `missing_days`    | A trusted daily record is missing from one window.             |
| `low_volume`      | A window has too few requests to judge the error rate.         |
| `missing_p95`     | A daily P95 value is missing from one window.                  |
| `zero_baseline`   | The baseline P95 is zero, so a percentage change is undefined. |

The thresholds live in `apps/api/src/config/insights.ts`. The UI shows them from the response rather than repeating them.

Error rate is expressed in percent. An error-rate insight's change is in percentage points, and a mean daily P95 insight's change is in relative percent. A coverage shortfall returns `insufficient_data` for the affected metric. The quality endpoint reports source-wide counts in `data` and selection-specific excluded row counts in `meta`.
