import { APP_SECTION } from '../../../shared/constants/routes';
import { Menu } from 'lucide-react';
import { Button, Sheet } from '../../../shared/ui';
import { CONSTANT } from './constant';
import { Brand } from './Brand';
import { Navigation } from './Navigation';
import type { AppShellProps } from './interface';
export const AppShell = ({ children }: AppShellProps) => {
  return (
    <div className="app-shell">
      <a className="skip-link" href={`#${APP_SECTION.OVERVIEW}`}>
        {CONSTANT.SKIP_TO_CONTENT}
      </a>
      <aside className="sidebar">
        <Brand />
        <Navigation />
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand">
            <Brand />
          </div>
          <span className="desktop-context">{CONSTANT.DASHBOARD_NAME}</span>
          <div className="mobile-nav">
            <Sheet
              title={CONSTANT.NAVIGATION_TITLE}
              description={CONSTANT.NAVIGATION_DESCRIPTION}
              variant="navigation"
              trigger={
                <Button aria-label={CONSTANT.OPEN_NAVIGATION}>
                  <Menu size={20} />
                </Button>
              }
            >
              <Navigation inSheet />
            </Sheet>
          </div>
        </header>
        <main
          id={APP_SECTION.OVERVIEW}
          tabIndex={-1}
          className="workspace-content"
        >
          {children}
        </main>
      </div>
    </div>
  );
};
