import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';

import '@fontsource-variable/archivo/wdth.css'; // Archivo with its width axis: body text and condensed labels
import '@fontsource/bodoni-moda/800.css';
import '@fontsource/bodoni-moda/900-italic.css';
import '@fontsource/vt323';

import './styles/tokens.css';
import './styles/base.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
