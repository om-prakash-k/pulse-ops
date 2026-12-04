import { StrictMode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { normalizeLocation } from './app/routes';
import './styles/base.css';

const root = document.getElementById('root');
const queryClient = new QueryClient();
if (!root) throw new Error('Missing application root');
// Resolve the route before the first render so the right page loads directly.
normalizeLocation();
createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
