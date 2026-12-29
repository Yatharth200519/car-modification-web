import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './i18n/index.js';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { CustomizerProvider } from './contexts/CustomizerContext.jsx';
import { AudioProvider } from './contexts/AudioContext.jsx';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary fallbackTitle="Application Initialization Error">
      <AuthProvider>
        <CustomizerProvider>
          <AudioProvider>
            <App />
          </AudioProvider>
        </CustomizerProvider>
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
