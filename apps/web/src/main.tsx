import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { IconContext } from 'react-icons';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IconContext.Provider value={{ className: 'app-icon', style: { verticalAlign: 'middle' } }}>
      <App />
    </IconContext.Provider>
  </StrictMode>,
);
