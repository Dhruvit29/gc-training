import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './app/App';
import { rootElement } from './common/constants';

import { PublicClientApplication, EventType, AuthenticationResult } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import { msalConfig } from './api/config/auth';

// Bootstrap components
import 'bootstrap/dist/css/bootstrap.min.css';
import { Provider } from 'react-redux';
import { persistor, store } from './redux/store';
import { PersistGate } from 'redux-persist/integration/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const msalInstance = new PublicClientApplication(msalConfig);

const queryClient = new QueryClient();

/**
 * MSAL v3 requires explicit initialisation before any interaction.
 * Without awaiting this, popup/redirect auth will fail with:
 *   "a fragment is not present"
 * because the library isn't ready to process the response.
 */
msalInstance.initialize().then(() => {
  // Listen for sign-in events to set active account
  msalInstance.addEventCallback((event) => {
    if (event.eventType === EventType.LOGIN_SUCCESS && event.payload) {
      const result = event.payload as AuthenticationResult;
      if (result.account) {
        msalInstance.setActiveAccount(result.account);
      }
    }
  });

  ReactDOM.render(
    <React.StrictMode>
      <QueryClientProvider client={queryClient}>
        <MsalProvider instance={msalInstance}>
          <Provider store={store}>
            <PersistGate loading={null} persistor={persistor}>
              <App />
            </PersistGate>
          </Provider>
        </MsalProvider>
      </QueryClientProvider>
    </React.StrictMode>,
    rootElement
  );
});
