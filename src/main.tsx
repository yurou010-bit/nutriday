import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    // Clean up any stale dev service workers so Vite dev server always serves fresh modules
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        for (const registration of registrations) {
          void registration.unregister();
        }
      })
      .catch(() => {});
  } else {
    try {
      registerSW({
        immediate: true,
        onRegisterError: () => {
          // Ignore SW registration issues in restricted iframe contexts
        },
      });
    } catch {
      // Ignore SW errors
    }
  }
}

createRoot(document.getElementById('root')!).render(<App />);
