import { FilterScope } from '../../components/filters/FilterScope';
import { PageHeader } from '../../components/layout/PageHeader';
import { PageSkeleton } from '../../components/layout/PageSkeleton';
import { CONSTANT } from './constant';
import { InsightsContent } from './InsightsContent';

export const InsightsPage = () => (
  <>
    <PageHeader title={CONSTANT.TITLE} description={CONSTANT.DESCRIPTION} />
    <FilterScope skeleton={<PageSkeleton heading={false} />}>
      {({ filters }) => <InsightsContent filters={filters} />}
    </FilterScope>
  </>
);
