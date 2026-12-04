import { z } from 'zod';

export const serviceIds = [
  'auth-api',
  'payments-api',
  'search',
  'notifications',
  'reports',
  'media-resize',
  'web-gateway',
  'ledger',
] as const;
export const serviceIdSchema = z.enum(serviceIds);
export const regionSchema = z.enum([
  'ap-south-1',
  'ap-southeast-1',
  'eu-west-1',
  'us-east-1',
]);

const sourceRowSchema = z
  .strictObject({
    date: z.iso.date(),
    service: z
      .string()
      .refine(
        (value) =>
          serviceIdSchema.safeParse(value.trim().toLowerCase()).success,
      ),
    region: regionSchema,
    requests: z.int().nonnegative(),
    errors: z.int().nonnegative(),
    p95_ms: z.number().nonnegative().nullable(),
    cost_usd: z.number(),
  })
  .refine((row) => row.errors <= row.requests, {
    path: ['errors'],
    message: 'Errors cannot exceed requests.',
  });

export const sourceSchema = z.array(sourceRowSchema).min(1);
export type SourceRow = z.infer<typeof sourceRowSchema>;
