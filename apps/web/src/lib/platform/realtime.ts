/**
 * Realtime transport abstraction — Volume 4 (telemetry pipeline) + Volume 5.
 *
 *   Simulator | ESP32  ->  MQTT  ->  Telemetry Service  ->  WebSocket  ->  UI
 *
 * Feature code only ever calls `realtime.subscribe(topic, handler)`. Swapping
 * `platformConfig.dataSource` from `simulation` to `live` replaces the source
 * with a WebSocket/MQTT bridge — no UI component changes required.
 */
import { platformConfig, type Topic } from "./config";
import { topics } from "./config";
import { io, Socket } from "socket.io-client";
import { authStore } from "./auth";

export type RealtimeMessage<T = unknown> = {
  topic: Topic;
  timestamp: number;
  payload: T;
};

export type RealtimeHandler<T = unknown> = (message: RealtimeMessage<T>) => void;

export interface RealtimeTransport {
  readonly name: string;
  connect(): void;
  disconnect(): void;
  subscribe<T>(topic: Topic, handler: RealtimeHandler<T>): () => void;
  publish<T>(topic: Topic, payload: T): void;
}

/** In-process pub/sub bus shared by the simulation transport. */
class LocalBus {
  private handlers = new Map<string, Set<RealtimeHandler<never>>>();

  on<T>(topic: Topic, handler: RealtimeHandler<T>) {
    const set = this.handlers.get(topic) ?? new Set();
    set.add(handler as RealtimeHandler<never>);
    this.handlers.set(topic, set);
    return () => set.delete(handler as RealtimeHandler<never>);
  }

  emit<T>(topic: Topic, payload: T) {
    const set = this.handlers.get(topic);
    if (!set) return;
    const message: RealtimeMessage<T> = { topic, timestamp: Date.now(), payload };
    for (const handler of set) (handler as unknown as RealtimeHandler<T>)(message);
  }

  hasSubscribers(topic: Topic) {
    return (this.handlers.get(topic)?.size ?? 0) > 0;
  }
}

export const bus = new LocalBus();

class SimulationTransport implements RealtimeTransport {
  readonly name = "simulation";
  connect() {}
  disconnect() {}
  subscribe<T>(topic: Topic, handler: RealtimeHandler<T>) {
    return bus.on(topic, handler);
  }
  publish<T>(topic: Topic, payload: T) {
    bus.emit(topic, payload);
  }
}



/**
 * Placeholder for the production transport. Implement against
 * `platformConfig.websocketUrl` (telemetry fan-out) and `mqttUrl` (device
 * commands) during the hardware phase — see docs/HARDWARE.md.
 */
class LiveTransport implements RealtimeTransport {
  readonly name = "live";
  private socket: Socket | null = null;
  private token: string | null = null;

  connect() {
    if (!platformConfig.websocketUrl || typeof window === "undefined") return;

    // Fetch the current token
    const currentToken = authStore.getSession()?.accessToken || null;

    if (this.socket) {
       // If socket exists but token changed, disconnect and reconnect
       if (this.token !== currentToken) {
           this.socket.disconnect();
       } else {
           if (this.socket.disconnected) {
               this.socket.connect();
           }
           return;
       }
    }

    if (!currentToken) return;

    this.token = currentToken;
    this.socket = io(platformConfig.websocketUrl, {
      auth: { token: currentToken },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.socket.on("connect", () => {
      console.log(`[WebSocket] Connected successfully`);
    });

    this.socket.on("disconnect", (reason) => {
      console.log(`[WebSocket] Disconnected: ${reason}`);
    });

    this.socket.on("connect_error", (err) => {
      console.error(`[WebSocket] Connection error:`, err);
    });

    // Listen to standard VEXSUL telemetry topics
    this.socket.on("vexsul/telemetry", (payload) => {
      bus.emit(topics.telemetry, payload);
    });

    this.socket.on("vexsul/device/alerts", (payload) => {
      bus.emit(topics.deviceAlerts, payload);
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.token = null;
  }

  subscribe<T>(topic: Topic, handler: RealtimeHandler<T>) {
    this.connect();
    return bus.on(topic, handler);
  }

  publish<T>(topic: Topic, payload: T) {
    this.socket?.emit(topic, payload);
  }
}

export const realtime: RealtimeTransport =
  platformConfig.dataSource === "live" ? new LiveTransport() : new SimulationTransport();
