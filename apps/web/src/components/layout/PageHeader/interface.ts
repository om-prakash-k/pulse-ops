import type { ReactNode } from 'react';

export interface PageHeaderProps {
  title: string;
  description: string;
  /** Page-level actions shown beside the title, such as Refresh. */
  actions?: ReactNode;
}
