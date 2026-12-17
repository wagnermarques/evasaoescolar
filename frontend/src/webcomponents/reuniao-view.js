import { LitElement, html, css } from 'lit'
import { live } from 'lit/directives/live.js'
import '@fzl/webcomponents-lit/webrtc-call'
import {
  DEFAULT_FREE_STUN_SERVERS,
  inspectWebRtcEnvironment,
  getBrowserConnectionProfile,
  parseInviteExpiration,
  isInviteExpired,
  buildTimedInviteUrl,
} from '@fzl/webcomponents-lit/webrtc-call'
import { navigate } from 'fzl-fund-appshell--lit'

const TTL_OPTIONS = [
  { value: '15', label: '15 minutos' },
  { value: '60', label: '1 hora' },
  { value: '240', label: '4 horas' },
  { value: '1440', label: '24 horas' },
  { value: '0', label: 'Sem expiração' },
]

function randomRoomCode() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `atendimento-${num}`
}

function formatDateTime(ms) {
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(ms))
}

export class ReuniaoView extends LitElement {
  static properties = {
    roomId: { type: String, attribute: 'room-id' },
    expiresAt: { type: String, attribute: 'expires-at' },
    _roomInput: { state: true },
    _displayName: { state: true },
    _ttlMinutes: { state: true },
    _now: { state: true },
    _envReport: { state: true },
    _toastMessage: { state: true },
  }

  static styles = css`
    :host {
      display: block;
      max-width: 900px;
      margin: 0 auto;
      padding: 16px 20px 80px;
      color: var(--md-sys-color-on-surface);
    }
    h1 {
      font-size: 1.5rem;
      margin: 0 0 8px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .subtitle {
      margin: 0 0 18px;
      font-size: 0.94rem;
      color: var(--md-sys-color-on-surface-variant);
      line-height: 1.5;
    }
    .room-panel {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 12px;
      padding: 16px;
      margin-bottom: 18px;
      border-radius: 12px;
      border: 1px solid var(--md-sys-color-outline-variant, #e0e0e0);
      background: var(--md-sys-color-surface);
    }
    .room-panel md-outlined-text-field,
    .room-panel md-outlined-select {
      flex: 1 1 170px;
    }
    .room-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .banner {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      margin-bottom: 16px;
      border-radius: 10px;
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
      font-size: 0.88rem;
    }
    .expired-card {
      padding: 24px;
      border-radius: 12px;
      border: 1px solid var(--md-sys-color-error);
      background: var(--md-sys-color-error-container);
      color: var(--md-sys-color-on-error-container);
      text-align: center;
    }
    .toast {
      position: fixed;
      left: 50%;
      bottom: 24px;
      transform: translateX(-50%);
      background: var(--md-sys-color-inverse-surface, #313033);
      color: var(--md-sys-color-inverse-on-surface, #f4eff4);
      padding: 10px 18px;
      border-radius: 8px;
      font-size: 0.9rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      z-index: 100;
    }
  `

  constructor() {
    super()
    this._roomInput = randomRoomCode()
    this._displayName = 'Coordenação'
    this._ttlMinutes = '60'
    this._now = Date.now()
    this._envReport = null
    this._toastMessage = null
    this._toastTimer = null
    this._clockTimer = null
  }

  connectedCallback() {
    super.connectedCallback()
    if (this.roomId) {
      this._roomInput = this.roomId
    }
    this._now = Date.now()
    this._clockTimer = setInterval(() => {
      this._now = Date.now()
    }, 15_000)
    this._inspectBrowser()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    clearInterval(this._clockTimer)
    clearTimeout(this._toastTimer)
  }

  updated(changed) {
    if (changed.has('roomId') && this.roomId) {
      this._roomInput = this.roomId
    }
  }

  async _inspectBrowser() {
    try {
      this._envReport = await inspectWebRtcEnvironment()
    } catch {
      // Ambiente sem navigator completo
    }
  }

  _showToast(msg) {
    this._toastMessage = msg
    clearTimeout(this._toastTimer)
    this._toastTimer = setTimeout(() => {
      this._toastMessage = null
    }, 3000)
  }

  _newRoom() {
    const next = randomRoomCode()
    this._roomInput = next
    navigate(`reuniao/${next}`)
  }

  async _copyInviteLink() {
    const room = (this._roomInput || '').trim() || randomRoomCode()
    this._roomInput = room
    const ttl = Number(this._ttlMinutes || 0)
    const base = `${location.origin}${location.pathname}#/reuniao/${encodeURIComponent(room)}`
    const url = ttl > 0 ? buildTimedInviteUrl(base, ttl * 60_000) : base
    try {
      await navigator.clipboard.writeText(url)
      this._showToast('Link da sala copiado!')
    } catch {
      this._showToast(url)
    }
  }

  _expirationMs() {
    return parseInviteExpiration(this.expiresAt)
  }

  render() {
    const exp = this._expirationMs()
    const expired = exp !== null && isInviteExpired(exp, this._now)
    const cleanRoom = (this._roomInput || '').trim() || 'atendimento-geral'
    const profile = this._envReport ? getBrowserConnectionProfile(this._envReport.browserName) : null

    return html`
      <h1>
        <md-icon>video_call</md-icon>
        Reunião online
      </h1>
      <p class="subtitle">
        Atendimento por vídeo, áudio, compartilhamento de tela e chat com alunos, responsáveis e equipe pedagógica.
      </p>

      ${expired
        ? html`
            <div class="expired-card" role="alert">
              <md-icon>link_off</md-icon>
              <h2>Link de reunião expirado</h2>
              <p>Este convite expirou em <strong>${formatDateTime(exp)}</strong>. Crie uma nova sala abaixo.</p>
              <md-filled-button @click=${this._newRoom}>
                <md-icon slot="icon">add</md-icon>
                Criar nova sala
              </md-filled-button>
            </div>
          `
        : html`
            ${exp !== null
              ? html`
                  <div class="banner">
                    <md-icon style="font-size:18px;--md-icon-size:18px;">schedule</md-icon>
                    <span>Convite válido até <strong>${formatDateTime(exp)}</strong>.</span>
                  </div>
                `
              : ''}

            <div class="room-panel">
              <md-outlined-text-field
                label="Código da sala"
                .value=${live(this._roomInput)}
                @input=${(e) => (this._roomInput = e.target.value)}
              ></md-outlined-text-field>

              <md-outlined-text-field
                label="Seu nome"
                .value=${live(this._displayName)}
                @input=${(e) => (this._displayName = e.target.value)}
              ></md-outlined-text-field>

              <md-outlined-select
                label="Validade do link"
                .value=${live(this._ttlMinutes)}
                @change=${(e) => (this._ttlMinutes = e.target.value)}
              >
                ${TTL_OPTIONS.map(
                  (opt) => html`<md-select-option value=${opt.value}><div slot="headline">${opt.label}</div></md-select-option>`,
                )}
              </md-outlined-select>

              <div class="room-actions">
                <md-outlined-button @click=${this._newRoom}>
                  <md-icon slot="icon">refresh</md-icon>
                  Nova sala
                </md-outlined-button>
                <md-filled-button @click=${this._copyInviteLink}>
                  <md-icon slot="icon">share</md-icon>
                  Copiar link de convite
                </md-filled-button>
              </div>
            </div>

            ${profile
              ? html`
                  <div class="banner">
                    <md-icon style="font-size:18px;--md-icon-size:18px;">info</md-icon>
                    <span>Navegador: <strong>${this._envReport.browserName}</strong> (${profile.windowLabel})</span>
                  </div>
                `
              : ''}

            <fzl-webrtc-call
              signaling-mode="manual"
              ice-servers=${DEFAULT_FREE_STUN_SERVERS.join(',')}
              room-id=${cleanRoom}
              display-name=${this._displayName.trim() || 'Participante'}
              enable-chat
              enable-screen-share
            ></fzl-webrtc-call>
          `}

      ${this._toastMessage ? html`<div class="toast">${this._toastMessage}</div>` : ''}
    `
  }
}

if (!customElements.get('reuniao-view')) {
  customElements.define('reuniao-view', ReuniaoView)
}
