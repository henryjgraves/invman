import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Container } from 'react-dom/client';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { InventoryProvider } from '@/context/InventoryContext';
import { ConfigProvider } from '@/context/ConfigContext';
import App from './App.jsx';
import './index.css';
import { ServerProvider } from './context/ServerContext.js';

const root: Container = document.getElementById('root') as Container;

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <ServerProvider>
        <ConfigProvider>
          <AuthProvider>
            <InventoryProvider>
              <App />
            </InventoryProvider>
          </AuthProvider>
        </ConfigProvider>
      </ServerProvider>
    </BrowserRouter>
  </StrictMode>,
);
