export class CollabClient {
  constructor(roomId, onEvent) {
    this.roomId = roomId;
    this.onEvent = onEvent;
    this.ws = null;
    this.peer = null;
    this.peers = new Map();
    this.lastCursorSent = 0;
    this.reconnectTimer = null;
    this.bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(`canvasflow:${roomId}`) : null;

    if (this.bc) {
      this.bc.onmessage = (e) => {
        if (e.data && e.data.origin !== this.localId && (!this.ws || this.ws.readyState !== WebSocket.OPEN)) {
          this.onEvent(e.data);
        }
      };
    }
    this.localId = Math.random().toString(36).slice(2, 8);
  }

  connect() {
    const protocol = location.protocol === "https:" ? "wss" : "ws";
    const name = `Designer-${this.localId.slice(0, 3).toUpperCase()}`;
    const url = `${protocol}://${location.host}/ws/${encodeURIComponent(this.roomId)}?name=${encodeURIComponent(name)}`;

    try {
      this.ws = new WebSocket(url);
    } catch {
      this.onEvent({ type: "status", online: false, label: "Local Tab Sync" });
      return;
    }

    this.ws.addEventListener("open", () => {
      this.onEvent({ type: "status", online: true, label: "Live Sync" });
    });

    this.ws.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "welcome") {
          this.peer = data.peer;
          this.peers.clear();
          (data.snapshot?.peers || []).forEach((p) => {
            if (p.peer_id !== this.peer.peer_id) this.peers.set(p.peer_id, p);
          });
        } else if (data.type === "peer_joined") {
          this.peers.set(data.peer.peer_id, data.peer);
        } else if (data.type === "peer_left") {
          this.peers.delete(data.peer_id);
        } else if (data.type === "cursor") {
          this.peers.set(data.peer_id, data);
        }
        this.onEvent(data);
      } catch {
        // ignore malformed frames
      }
    });

    this.ws.addEventListener("close", () => {
      this.onEvent({ type: "status", online: false, label: "Reconnecting..." });
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = setTimeout(() => this.connect(), 2500);
    });

    this.ws.addEventListener("error", () => {
      this.onEvent({ type: "status", online: false, label: "Local Mode" });
    });
  }

  send(payload) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    } else if (this.bc) {
      this.bc.postMessage({ ...payload, origin: this.localId });
    }
  }

  sendCursor(x, y) {
    const now = performance.now();
    if (now - this.lastCursorSent < 45) return; // throttle to ~22fps
    this.lastCursorSent = now;
    this.send({ type: "cursor", x: Math.round(x), y: Math.round(y) });
  }

  upsert(element) {
    this.send({ type: "upsert", element });
  }

  remove(id) {
    this.send({ type: "delete", id });
  }

  syncAll(elements) {
    this.send({ type: "sync", elements });
  }
}
