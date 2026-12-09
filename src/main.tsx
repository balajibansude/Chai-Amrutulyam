import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { initialiseStorage } from './services/storage';
import './styles/index.css';

// Seed products, demo accounts and demo orders on first visit only.
initialiseStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
