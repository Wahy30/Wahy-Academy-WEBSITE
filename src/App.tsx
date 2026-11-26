import { BrowserRouter } from 'react-router-dom';
import AppRouter from './app/router/AppRouter';
import { AppProviders } from './shared/providers/AppProviders';
import ScrollToTop from './shared/components/layout/ScrollToTop';
import AppLanguageInitializer from './shared/components/AppLanguageInitializer';
import '@/i18n';

function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <AppLanguageInitializer />
        <ScrollToTop />
        <AppRouter />
      </BrowserRouter>
    </AppProviders>
  );
}

export default App;
