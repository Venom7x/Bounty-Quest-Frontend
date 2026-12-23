// src/App.jsx
import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import ToastContainer from './components/common/ToastContainer';
import LevelEventOverlay from './components/player/LevelEventOverlay';
import AppRoutes from './routes/AppRoutes';
import { useAuthStore } from './store/authStore';

export default function App() {
  const hydrateSession = useAuthStore((s) => s.hydrateSession);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  return (
    <BrowserRouter>
      <AppRoutes />
      <ToastContainer />
      <LevelEventOverlay />
    </BrowserRouter>
  );
}