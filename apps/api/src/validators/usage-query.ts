import { z } from 'zod';
import { regionSchema, serviceIdSchema } from '../data/usage-schema.ts';

export const usageQuerySchema = z
  .strictObject({
    service: serviceIdSchema.optional(),
    region: regionSchema.optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    search: z.string().trim().max(100).toLowerCase().optional(),
    sortBy: z
      .enum([
        'serviceId',
        'requests',
        'errors',
        'errorRate',
        'meanDailyP95Ms',
        'costUsd',
      ])
      .optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  })
  .refine(({ from, to }) => !from || !to || from <= to, {
    path: ['to'],
    message: 'End date must be on or after start date.',
  });

export type UsageQuery = z.infer<typeof usageQuerySchema>;
