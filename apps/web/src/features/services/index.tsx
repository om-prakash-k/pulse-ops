import { FilterScope } from '../../components/filters/FilterScope';
import { PageHeader } from '../../components/layout/PageHeader';
import { PageSkeleton } from '../../components/layout/PageSkeleton';
import { Card } from '../../shared/ui';
import { CONSTANT } from './constant';
import { ServiceLeaders } from './ServiceLeaders';
import { ServiceTableSection } from './ServiceTable';

export const ServicesPage = () => (
  <>
    <PageHeader title={CONSTANT.TITLE} description={CONSTANT.DESCRIPTION} />
    <FilterScope skeleton={<PageSkeleton heading={false} />} sortable>
      {({ filters, state: { sortBy, sortOrder } }) => (
        <>
          <ServiceLeaders filters={filters} />
          <Card aria-labelledby="services-heading">
            <ServiceTableSection
              filters={filters}
              sort={{ sortBy, sortOrder }}
            />
          </Card>
        </>
      )}
    </FilterScope>
  </>
);
