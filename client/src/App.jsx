import { Component } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthBootstrap } from './hooks/useAuth.js';
import { useTheme } from './hooks/useTheme.js';
import { Navbar } from './components/Navbar.jsx';
import { OfflineBanner } from './components/ui/OfflineBanner.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';
import { t } from './i18n/index.js';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 10_000,
    },
  },
});

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="container page-shell">
          <section className="card stack-md">
            <h1>{t('app.errorTitle')}</h1>
            <p className="text-muted">{t('app.errorRefresh')}</p>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  useAuthBootstrap();
  const { isDark, toggleTheme } = useTheme();

  return (
    <>
      <OfflineBanner />
      <Navbar isDark={isDark} onToggleTheme={toggleTheme} />
      <AppRoutes isDark={isDark} onToggleTheme={toggleTheme} />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
