import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/app/App';
import { installApi } from './api';
import { renderWithProviders, usePhoneScreen } from './render';

vi.mock('../src/service/http', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/service/http')>();
  return { ...actual, http: { get: vi.fn() } };
});

vi.mock('../src/components/charts/EChart', () => ({
  EChart: ({ label }: { label: string }) => (
    <div role="img" aria-label={label} />
  ),
}));

// Analytics scripts are not loaded in tests.
vi.mock('@vercel/analytics/react', () => ({ Analytics: () => null }));
vi.mock('@vercel/speed-insights/react', () => ({ SpeedInsights: () => null }));

const sidebar = () =>
  within(screen.getAllByRole('navigation', { name: 'Workspace' })[0]!);

describe('App shell and routing', () => {
  it('opens the dashboard and marks it active', async () => {
    installApi();
    renderWithProviders(<App />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument();
    expect(sidebar().getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await waitFor(() => expect(document.title).toBe('Dashboard | PulseOps'));
  });

  it('shows the live alert count on Insights', async () => {
    installApi();
    renderWithProviders(<App />);
    const insights = sidebar().getByRole('link', { name: /Insights/ });
    expect(await within(insights).findByText('2')).toBeInTheDocument();
    expect(insights).toHaveTextContent('alerts');
  });

  it('navigates between pages and keeps the filters in the link', async () => {
    window.history.replaceState(null, '', '/#/dashboard?range=7d');
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<App />);
    const services = sidebar().getByRole('link', { name: 'Services' });
    expect(services).toHaveAttribute('href', '#/services?range=7d');
    await user.click(services);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Services' }),
    ).toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute('id', 'main-content');
  });

  it.each([
    ['#/nope', '#/dashboard'],
    ['#insights', '#/insights'],
  ])('redirects %s to %s', async (hash, expected) => {
    window.history.replaceState(null, '', `/${hash}`);
    installApi();
    renderWithProviders(<App />);
    await waitFor(() => expect(window.location.hash).toBe(expected));
  });

  it('focuses content from the skip link without changing the route', async () => {
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await user.click(screen.getByRole('link', { name: 'Skip to content' }));
    expect(document.activeElement).toHaveAttribute('id', 'main-content');
    expect(window.location.hash).toBe('#/dashboard');
  });

  it('navigates from the mobile menu sheet', async () => {
    usePhoneScreen();
    installApi();
    const user = userEvent.setup();
    renderWithProviders(<App />);
    await user.click(screen.getByRole('button', { name: 'Open navigation' }));
    const sheet = await screen.findByRole('dialog', {
      name: 'Workspace navigation',
    });
    await user.click(within(sheet).getByRole('link', { name: 'Data source' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Data source' }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });
});
