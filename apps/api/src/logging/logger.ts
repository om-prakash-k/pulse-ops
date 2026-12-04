import {
  pino,
  type DestinationStream,
  type Logger,
  type LoggerOptions,
} from 'pino';

/**
 * Level from `LOG_LEVEL`. Defaults to `info`, or `silent` under Vitest so test
 * output stays clean (set `LOG_LEVEL` to see logs while testing).
 */
const defaultLevel = () =>
  process.env.LOG_LEVEL ?? (process.env.VITEST ? 'silent' : 'info');

const baseOptions = (level: string): LoggerOptions => ({
  level,
  base: { service: 'pulseops-api' },
  timestamp: pino.stdTimeFunctions.isoTime,
});

/**
 * Structured JSON logger. Writes synchronously, so a serverless function frozen
 * right after responding (Vercel) never loses buffered lines. In a local
 * terminal outside production it pretty-prints instead (pino-pretty).
 * Pass `destination` to capture output, e.g. in tests.
 */
export const createLogger = (
  destination?: DestinationStream,
  level = defaultLevel(),
): Logger => {
  // Level as a label ("warn"), not a number, which reads better in Vercel's log search.
  const options: LoggerOptions = {
    ...baseOptions(level),
    formatters: { level: (label) => ({ level: label }) },
  };
  if (destination) return pino(options, destination);
  if (process.stdout.isTTY && process.env.NODE_ENV !== 'production')
    return pino({
      ...baseOptions(level),
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:HH:MM:ss',
          ignore: 'pid,hostname,service',
        },
      },
    });
  return pino(options, pino.destination({ sync: true }));
};

export const logger = createLogger();
