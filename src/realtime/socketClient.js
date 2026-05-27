const DEFAULT_WS_URL = 'ws://localhost:8787';
const CLIENT_ID_KEY = 'hydro_ws_client_id_v1';

function createClientId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `hydro-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getClientId() {
  if (typeof window === 'undefined') {
    return 'server';
  }

  const existing = window.localStorage.getItem(CLIENT_ID_KEY);
  if (existing) {
    return existing;
  }

  const next = createClientId();
  window.localStorage.setItem(CLIENT_ID_KEY, next);
  return next;
}

class HydroRealtimeClient {
  constructor() {
    this.clientId = getClientId();
    this.socket = null;
    this.status = 'idle';
    this.messageListeners = new Set();
    this.statusListeners = new Set();
    this.reconnectTimer = null;
    this.reconnectDelayMs = 2000;
    this.connectionUrl = '';
  }

  getStatus() {
    return this.status;
  }

  getClientId() {
    return this.clientId;
  }

  connect(url = import.meta.env.VITE_WS_URL || DEFAULT_WS_URL) {
    if (typeof window === 'undefined' || typeof window.WebSocket === 'undefined') {
      this.updateStatus('unsupported');
      return;
    }

    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.connectionUrl = url;
    this.updateStatus(this.status === 'idle' ? 'connecting' : 'reconnecting');

    try {
      this.socket = new WebSocket(url);
    } catch {
      this.scheduleReconnect();
      this.updateStatus('offline');
      return;
    }

    this.socket.addEventListener('open', () => {
      this.reconnectDelayMs = 2000;
      this.updateStatus('connected');
      this.send('client.hello', {
        clientId: this.clientId,
        sentAt: new Date().toISOString(),
      });
    });

    this.socket.addEventListener('message', (event) => {
      try {
        const message = JSON.parse(event.data);
        this.messageListeners.forEach((listener) => listener(message));
      } catch {
        // Ignore malformed messages from external servers.
      }
    });

    this.socket.addEventListener('close', () => {
      this.socket = null;
      this.updateStatus('offline');
      this.scheduleReconnect();
    });

    this.socket.addEventListener('error', () => {
      this.updateStatus('offline');
    });
  }

  subscribe(listener) {
    this.messageListeners.add(listener);
    return () => {
      this.messageListeners.delete(listener);
    };
  }

  subscribeToStatus(listener) {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  send(type, payload) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      return false;
    }

    this.socket.send(
      JSON.stringify({
        type,
        clientId: this.clientId,
        payload,
      }),
    );
    return true;
  }

  updateStatus(status) {
    this.status = status;
    this.statusListeners.forEach((listener) => listener(status));
  }

  scheduleReconnect() {
    if (typeof window === 'undefined' || this.reconnectTimer || !this.connectionUrl) {
      return;
    }

    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.reconnectDelayMs = Math.min(this.reconnectDelayMs * 1.5, 10000);
      this.connect(this.connectionUrl);
    }, this.reconnectDelayMs);
  }
}

export const hydroRealtimeClient = new HydroRealtimeClient();
