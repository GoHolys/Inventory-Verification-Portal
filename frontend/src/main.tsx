import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Hydrate auth state from localStorage on startup
const storedAuth = localStorage.getItem('auth-storage');
if (storedAuth) {
  try {
    const parsed = JSON.parse(storedAuth);
    if (parsed.state?.token) {
      // Auth store will auto-hydrate via zustand persist middleware
    }
  } catch {
    // Ignore parse errors
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
