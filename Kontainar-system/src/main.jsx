import { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import Spinner from './views/spinner/Spinner.jsx';
import { CustomizerContextProvider } from './context/CustomizerContext.jsx';
import ErrorBoundary from './components/shared/ErrorBoundary.jsx';
import { initSSOHandler } from './utils/sso-handler.js';
import './index.css';
import 'focus-visible';

async function bootstrap() {
  // استورد ملفات التطبيق
  await import('./utils/i18n.jsx');

  // Initialize SSO token handler (checks for ?token= in URL)
  initSSOHandler();

  ReactDOM.createRoot(document.getElementById('root')).render(
    <CustomizerContextProvider>
      <ErrorBoundary>
        <Suspense fallback={<Spinner />}>
          <App />
        </Suspense>
      </ErrorBoundary>
    </CustomizerContextProvider>,
  );
}

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Bootstrap error:', error);
});
