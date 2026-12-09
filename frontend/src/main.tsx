import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { aplicarAcessibilidade } from './components/Acessibilidade';
import './styles/global.css';

aplicarAcessibilidade(); // aplica as preferências antes de desenhar a tela (evita "piscar")

const raiz = document.getElementById('root');
if (!raiz) throw new Error('Elemento #root não encontrado no index.html');

createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
