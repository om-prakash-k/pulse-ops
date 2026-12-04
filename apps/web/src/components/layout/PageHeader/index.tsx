import { HeroBackdrop } from './HeroBackdrop';
import type { PageHeaderProps } from './interface';

export const PageHeader = ({
  title,
  description,
  actions,
}: PageHeaderProps) => (
  <header className="page-heading">
    <HeroBackdrop />
    <div className="page-heading-text">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    {actions && <div className="page-heading-actions">{actions}</div>}
  </header>
);
