import { queryOptions } from '@tanstack/react-query';
import type {
  QualityRecordsModel,
  SnapshotModel,
} from '../models/snapshotModel';
import { API_ROUTE } from '../shared/constants/routes';
import { SERVICE_MESSAGE } from '../shared/constants/messages';
import { handleServiceError, http } from './http';
import {
  deserializeQualityRecords,
  deserializeSnapshot,
} from './dto/snapshotDto';

/** Every usage query key starts with this, so one invalidation refreshes the dashboard. */
export const USAGE_QUERY_ROOT = ['usage'] as const;

const getSnapshot = async (signal: AbortSignal): Promise<SnapshotModel> => {
  try {
    const { data } = await http.get<unknown>(API_ROUTE.QUALITY, { signal });
    return deserializeSnapshot(data);
  } catch (cause) {
    return handleServiceError(cause, SERVICE_MESSAGE.SNAPSHOT_LOAD_ERROR);
  }
};

const getQualityRecords = async (
  signal: AbortSignal,
): Promise<QualityRecordsModel> => {
  try {
    const { data } = await http.get<unknown>(API_ROUTE.QUALITY_RECORDS, {
      signal,
    });
    return deserializeQualityRecords(data);
  } catch (cause) {
    return handleServiceError(cause, SERVICE_MESSAGE.RECORDS_LOAD_ERROR);
  }
};

export const snapshotQuery = queryOptions({
  queryKey: [...USAGE_QUERY_ROOT, 'quality'] as const,
  queryFn: ({ signal }) => getSnapshot(signal),
  staleTime: Infinity,
  retry: false,
});

/** Audit rows are only needed on the data source page, so they load separately. */
export const qualityRecordsQuery = queryOptions({
  queryKey: [...USAGE_QUERY_ROOT, 'quality', 'records'] as const,
  queryFn: ({ signal }) => getQualityRecords(signal),
  staleTime: Infinity,
  retry: false,
});
