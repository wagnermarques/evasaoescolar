// Config declarativa do appshell (RNF-08, A6.0) — lida pelo vite.config.js (build)
// e entregue ao navegador como __APPSHELL_CONFIG__. O createAppShell() mescla
// os valores automaticamente, deixando o src/main.js só com o que é código.
// Acessibilidade conforme RNF-09: as duas fontes, os quatro temas e texto de 1x a 2x.
import { defineAppShellConfig } from 'fzl-fund-appshell--lit/config'

export default defineAppShellConfig({
  title: 'Evasão Escolar',
  storagePrefix: 'evasaoescolar',
  accessibility: {
    fonts: ['atkinson', 'opendyslexic'],
    themes: ['light', 'dark', 'high-contrast-light', 'high-contrast-dark'],
    textScale: { min: 1, max: 2 },
    defaults: { font: 'system', theme: 'system', textScale: 1 },
  },
  // Sem analytics nesta fase: o uso de GA4 com usuários menores de idade é
  // um dos pontos a negociar decorrentes do RNF-08.
  analytics: {
    provider: 'none',
  },
  // Prompt de instalação do PWA (A6 / fzl-fund-ui)
  installPrompt: {
    enabled: true,
    iosHint: true,
    dismissDays: 14,
    showInDrawer: true,
  },
  // Comunicação em tempo real via WebRTC (opt-in)
  webrtc: {
    enabled: true,
    signalingUrl: '',
    iceServers: ['stun:stun.l.google.com:19302'],
    keepAwakeDuringCall: true,
    features: { audio: true, video: true, screenShare: true, dataChannel: true },
  },
  // Compartilhamento social no menu lateral (A7)
  share: {
    enabled: true,
    title: 'Compartilhar este app',
    networks: ['whatsapp', 'telegram', 'facebook', 'x', 'linkedin', 'copy'],
    text: 'Evasão Escolar — Sistema de Acompanhamento (GEPIS)',
  },
  // Declaração dos backends (A6.1). No protótipo atual os dados são locais/demonstração.
  // A URL pode ser sobrescrita por ambiente com VITE_APPSHELL_BACKENDS_API_URL.
  backends: {
    api: { url: '', auth: 'bearer', health: '/health' },
  },
})
