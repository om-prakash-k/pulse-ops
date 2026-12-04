import { MAIN_CONTENT_ID } from '../../../shared/constants/routes';
import { History, Menu } from 'lucide-react';
import { useRef } from 'react';
import { Button, Sheet } from '../../../shared/ui';
import { RouteProgress } from '../RouteProgress';
import { CONSTANT } from './constant';
import { Brand } from './Brand';
import { Navigation } from './Navigation';
import type { AppShellProps } from './interface';
import { focusMainContent } from '../../../lib/focus';

export const AppShell = ({ children }: AppShellProps) => {
  const navigated = useRef(false);
  return (
    <div className="app-shell">
      {/* Focuses content directly: a hash link would be read as a route. */}
      <a
        className="skip-link"
        href={`#${MAIN_CONTENT_ID}`}
        onClick={(event) => {
          event.preventDefault();
          focusMainContent();
        }}
      >
        {CONSTANT.SKIP_TO_CONTENT}
      </a>
      <aside className="sidebar">
        <Brand />
        <Navigation />
        <div className="sidebar-footer">
          <History size={16} aria-hidden="true" />
          <span>
            {CONSTANT.SNAPSHOT_LABEL}
            <small>{CONSTANT.SNAPSHOT_NOTE}</small>
          </span>
        </div>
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
              onCloseAutoFocus={(event) => {
                if (!navigated.current) return;
                // After a page change, focus the new page rather than the menu button.
                navigated.current = false;
                event.preventDefault();
                window.scrollTo(0, 0);
                focusMainContent();
              }}
            >
              <Navigation
                onNavigate={() => {
                  navigated.current = true;
                }}
              />
            </Sheet>
          </div>
          <RouteProgress />
        </header>
        <main id={MAIN_CONTENT_ID} tabIndex={-1} className="workspace-content">
          {children}
        </main>
      </div>
    </div>
  );
};
