import { CONSTANT } from './constant';

export const SnapshotSkeleton = () => {
  return (
    <div className="snapshot-grid" role="status">
      <span className="sr-only">{CONSTANT.LOADING_DATASET_DETAILS}</span>
      <div aria-hidden="true" className="skeleton" />
      <div aria-hidden="true" className="skeleton skeleton--short" />
      <div aria-hidden="true" className="skeleton skeleton--short" />
    </div>
  );
};
