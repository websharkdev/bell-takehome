import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/react';
import type { ReactNode } from 'react';
import { NotificationsProvider } from './notifications';
import { ShopProvider } from './shop-context';
import { theme } from './theme';

type AppProvidersProps = {
  queryClient: QueryClient;
  children: ReactNode;
};

/**
 * Every context the app needs; shared by `main.tsx` and the tests.
 * `NuqsAdapter` (plain React SPA adapter) syncs catalog filters with the URL.
 */
export function AppProviders({ queryClient, children }: AppProvidersProps) {
  return (
    <NuqsAdapter>
      <ThemeProvider theme={theme}>
        <QueryClientProvider client={queryClient}>
          <NotificationsProvider>
            <ShopProvider>{children}</ShopProvider>
          </NotificationsProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </NuqsAdapter>
  );
}
