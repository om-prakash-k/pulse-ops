import { APP_SECTION } from '../../../shared/constants/routes';
import mark from '../../../../../../docs/design/ui/assets/logo/pulseops-mark.svg';
import { CONSTANT } from './constant';
export const Brand = () => {
  return (
    <a className="brand" href={`#${APP_SECTION.OVERVIEW}`}>
      <img src={mark} width={36} height={36} alt="" />
      <span>
        {CONSTANT.PRODUCT_NAME}
        <small>{CONSTANT.PRODUCT_DESCRIPTOR}</small>
      </span>
    </a>
  );
};
