import { BrowserRouter } from 'react-router-dom';
import { ScrollToTop } from '@/components/common/ScrollToTop';
import { AppProviders } from '@/providers/app-providers';
import { AppRoutes } from '@/routes/AppRoutes';

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppProviders>
        <AppRoutes />
      </AppProviders>
    </BrowserRouter>
  );
}

export default App;
