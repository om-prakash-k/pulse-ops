import { queryOptions } from '@tanstack/react-query';
import type { SnapshotModel } from '../models/snapshotModel';
import { API_ROUTE } from '../shared/constants/routes';
import { SERVICE_MESSAGE } from '../shared/constants/messages';
import { handleServiceError, http } from './http';
import { deserializeSnapshot } from './dto/snapshotDto';

const getSnapshot = async (signal: AbortSignal): Promise<SnapshotModel> => {
  try {
    const { data } = await http.get<unknown>(API_ROUTE.QUALITY, { signal });
    return deserializeSnapshot(data);
  } catch (cause) {
    return handleServiceError(cause, SERVICE_MESSAGE.SNAPSHOT_LOAD_ERROR);
  }
};

export const snapshotQuery = queryOptions({
  queryKey: ['usage', 'quality'] as const,
  queryFn: ({ signal }) => getSnapshot(signal),
  staleTime: Infinity,
  retry: false,
});
