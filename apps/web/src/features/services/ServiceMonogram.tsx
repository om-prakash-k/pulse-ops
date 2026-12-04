import type { ServiceMonogramProps } from './interface';

const IDENTITY_COUNT = 6;

/** Stable colour slot per service ID, so a service keeps its colour everywhere. */
const identitySlot = (serviceId: string) =>
  ([...serviceId].reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    IDENTITY_COUNT) +
  1;

const initials = (serviceId: string) => {
  const parts = serviceId.split('-').filter(Boolean);
  const [first = '', second = ''] = parts;
  return (
    parts.length > 1 ? `${first[0]}${second[0]}` : first.slice(0, 2)
  ).toUpperCase();
};

/** Decorative identity badge; the service name is always shown beside it. */
export const ServiceMonogram = ({
  serviceId,
  size = 'md',
}: ServiceMonogramProps) => (
  <span
    className={`monogram monogram--${size}`}
    data-identity={identitySlot(serviceId)}
    aria-hidden="true"
  >
    {initials(serviceId)}
  </span>
);
