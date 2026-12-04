# Service usage data quality report

This report records which source rows contribute to each dashboard metric and gives expected totals for checking the API.

Retrieved the [source JSON](https://hiring.safeai.global/datasets/service-usage.json) on 2026-12-04 at 17:30:52 UTC. The [repository copy](../../../data/service-usage.json) contains 31,344 bytes. Its SHA-256 is `b819e48538d09905f4a7a8b7c9cafab2da390ae0dc642480c698ec87220412c3`.

## Shape and coverage

The array contains 241 records across all 30 dates from October 1 through October 30, 2026. Each record has a calendar date (`date`), two string identifiers (`service`, `region`), nonnegative integer counts (`requests`, `errors`), a number or null in `p95_ms`, and a numeric `cost_usd`. Every observed error count is at most the corresponding request count.

| Region         | Canonical service IDs                                      |
| -------------- | ---------------------------------------------------------- |
| ap-south-1     | auth-api, payments-api, notifications, web-gateway, ledger |
| ap-southeast-1 | search                                                     |
| eu-west-1      | reports                                                    |
| us-east-1      | media-resize                                               |

## Reconciliation

Row numbers below are one-based array positions. Compare all seven raw field values for exact duplicates. Then trim and lowercase service IDs for grouping by date and canonical service.

- Rows 90 and 91 match exactly for payments-api on October 12. Count the record once.
- Rows 147 and 152 conflict on October 19. Quarantine both from every aggregate and retain both for audit. The same date has no web-gateway record. Its values are unknown.
- Rows 38 (media-resize, October 5) and 114 (auth-api, October 15) have null latency. Include their traffic and valid costs.
- Row 67 (search, October 9) has a cost of −130.28 USD. Exclude only this cost measurement.
- Row 204 (ledger, October 25) occurs after October 26 records. Sort by calendar date before calculating trends.

| Row | Date       | Source service | Region     | Requests | Errors | P95 ms | Cost USD |
| --- | ---------- | -------------- | ---------- | -------: | -----: | -----: | -------: |
| 147 | 2026-10-19 | payments-api   | ap-south-1 |   95,398 |    445 |    183 |    96.98 |
| 152 | 2026-10-19 | Payments-API   | ap-south-1 |  588,035 |    737 |     46 |   147.03 |

## Acceptance values for the API

The full window has **238 trusted service-days** across 240 possible service-days. Removing one duplicate copy and quarantining two conflicting rows reconciles the 241 source rows to 238. Apply the same selection to every metric before excluding invalid individual measurements.

| Metric              | Full-window value | Calculation                                          |
| ------------------- | ----------------: | ---------------------------------------------------- |
| Requests            |        44,133,921 | Sum trusted request counts                           |
| Errors              |           167,073 | Sum trusted error counts                             |
| Weighted error rate |         0.378559% | 100 × total errors / total requests                  |
| Mean daily P95      |        296.394 ms | 69,949 ms / 236 available daily service measurements |
| Valid cost          |     16,616.27 USD | Sum the 237 nonnegative costs in integer cents       |

## Sprint 2 contract decisions

Use the response and error envelopes in the [API plan](../../plan/03-data-model-api-contracts.md). Summary returns totals and measurement coverage, trends return date-ordered daily metrics, services return one aggregate per matching service, insights return evidence for each rule that fired, and quality returns source counts and affected records. Return null for an undefined rate or mean.

Use inclusive calendar dates, exact canonical service and region filters, and case-insensitive substring search on service ID and region. Combine active filters with AND. Sort service rows by the selected metric with service ID as a stable tie-breaker. Keep source-wide audit counts explicitly labelled.

Proposed insight thresholds for review before Sprint 2: compare the final five calendar days of the selected window against the preceding five within the same selection. Require five trusted daily measurements per window for the metric being evaluated. For error rate, require at least 1,000 requests in each window and an absolute increase of at least 0.5 percentage points. For mean daily P95, require a positive baseline and an increase of at least 25%. Flag a qualifying increase as a warning and one at twice its threshold as critical. Report insufficient coverage separately. These initial product thresholds need owner confirmation.
