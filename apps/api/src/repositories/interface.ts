import type { SourceQuality } from '@pulseops/contracts';
import type { UsageRow } from '../mappers/usage.ts';

export interface UsageRepository {
  readonly records: readonly UsageRow[];
  readonly excluded: readonly UsageRow[];
  readonly quality: SourceQuality;
}
