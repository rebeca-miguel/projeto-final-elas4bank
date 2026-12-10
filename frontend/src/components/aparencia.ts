/** Modo escuro e tradutor de Libras: preferências guardadas neste navegador. */
export type Tema = 'claro' | 'escuro';

const CHAVE_TEMA = 'elas4bank.tema';
const CHAVE_LIBRAS = 'elas4bank.libras';

const ler = (chave: string): string | null => {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
};
const guardar = (chave: string, valor: string) => {
  try {
    localStorage.setItem(chave, valor);
  } catch {
    /* vale só nesta visita */
  }
};

export const temaSalvo = (): Tema => (ler(CHAVE_TEMA) === 'escuro' ? 'escuro' : 'claro');

export function aplicarTema(tema: Tema) {
  document.documentElement.setAttribute('data-tema', tema);
  document.documentElement.style.colorScheme = tema === 'escuro' ? 'dark' : 'light';
  guardar(CHAVE_TEMA, tema);
}

export const librasSalvo = (): boolean => ler(CHAVE_LIBRAS) === '1';

/** VLibras: tradutor para a Língua Brasileira de Sinais (widget do Governo Federal, precisa de internet). */
export function ligarLibras(ligar: boolean) {
  guardar(CHAVE_LIBRAS, ligar ? '1' : '0');
  const existente = document.getElementById('vlibras-widget');
  if (!ligar) {
    existente?.remove();
    return;
  }
  if (existente) return;
  const caixa = document.createElement('div');
  caixa.id = 'vlibras-widget';
  caixa.setAttribute('vw', '');
  caixa.className = 'enabled';
  caixa.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
  document.body.appendChild(caixa);
  const script = document.createElement('script');
  script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
  script.onload = () => {
    const w = window as unknown as { VLibras?: { Widget: new (url: string) => unknown } };
    if (w.VLibras) new w.VLibras.Widget('https://vlibras.gov.br/app');
  };
  caixa.appendChild(script);
}

/** Chamado antes de desenhar a tela, para aplicar o que a pessoa já tinha escolhido. */
export function iniciarAparencia() {
  aplicarTema(temaSalvo());
  ligarLibras(true); // o botão azul do VLibras fica na lateral da tela
}
