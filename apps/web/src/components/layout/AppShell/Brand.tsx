import { APP_ROUTE } from '../../../shared/constants/routes';
import { useRouteHref } from '../../../hooks/useHashLocation';
import mark from '../../../../../../docs/design/ui/assets/logo/pulseops-mark.svg';
import { CONSTANT } from './constant';

export const Brand = () => {
  const href = useRouteHref(APP_ROUTE.DASHBOARD);
  return (
    <a className="brand" href={href}>
      <img src={mark} width={36} height={36} alt="" />
      <span>
        {CONSTANT.PRODUCT_NAME}
        <small>{CONSTANT.PRODUCT_DESCRIPTOR}</small>
      </span>
    </a>
  );
};
