import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import ShopContextProvider from './Context/ShopContext';
import { GoogleOAuthProvider } from '@react-oauth/google';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <GoogleOAuthProvider clientId="1030441708765-6t8l7momsblip7qcu0usqk79b55bhfba.apps.googleusercontent.com">
    <ShopContextProvider>
      <App />
    </ShopContextProvider>
  </GoogleOAuthProvider>
);
