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
  private socket: WebSocket | null = null;

  connect() {
    if (this.socket || !platformConfig.websocketUrl || typeof window === "undefined") return;
    this.socket = new WebSocket(platformConfig.websocketUrl);
    this.socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as RealtimeMessage;
        bus.emit(message.topic, message.payload);
      } catch {
        /* ignore malformed frames */
      }
    };
  }

  disconnect() {
    this.socket?.close();
    this.socket = null;
  }

  subscribe<T>(topic: Topic, handler: RealtimeHandler<T>) {
    this.connect();
    return bus.on(topic, handler);
  }

  publish<T>(topic: Topic, payload: T) {
    this.socket?.send(JSON.stringify({ topic, payload }));
  }
}

export const realtime: RealtimeTransport =
  platformConfig.dataSource === "live" ? new LiveTransport() : new SimulationTransport();
