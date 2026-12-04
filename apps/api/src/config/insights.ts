export const insightRules = {
  windowDays: 5,
  minimumRequests: 1000,
  errorRateIncrease: 0.5,
  latencyPercentIncrease: 25,
  criticalMultiplier: 2,
} as const;
