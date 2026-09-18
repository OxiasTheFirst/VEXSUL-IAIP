import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Logger } from "@nestjs/common";
import { Server, Socket } from "socket.io";
import { JwtUtil } from "../../modules/auth/utils/jwt.util";

@WebSocketGateway({
  cors: {
    origin: "*", // Configure based on environment (e.g. from ConfigService) in production
  },
})
export class TelemetryGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(TelemetryGateway.name);

  constructor() {
    console.log("TelemetryGateway instantiated!");
  }

  afterInit() {
    console.log("TelemetryGateway afterInit called!");
  }

  @WebSocketServer()
  server: Server;

  // Ideally this would be injected from ConfigService
  private readonly jwtSecret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || "vexsul-default-access-secret-dev-only";

  handleConnection(client: Socket) {
    this.logger.log(`handleConnection called for client ${client.id}`);
    try {
      const token = this.extractToken(client);
      if (!token) {
        this.logger.warn(`Client ${client.id} connection rejected (no token)`);
        client.disconnect();
        return;
      }

      const payload = JwtUtil.verify(token, this.jwtSecret);
      if (!payload) {
        this.logger.warn(`Client ${client.id} connection rejected (invalid token)`);
        client.disconnect();
        return;
      }

      // Attach context to socket for later use
      client.data.user = payload;
      
      // Join tenant room so they only receive events for their company
      client.join(`company:${payload.companyId}`);
      this.logger.log(`Client ${client.id} authenticated and joined company:${payload.companyId}`);

    } catch (error) {
      this.logger.error(`Error authenticating client ${client.id}`, error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client ${client.id} disconnected`);
  }

  private extractToken(client: Socket): string | null {
    // Socket.io typically passes auth in the handshake.auth object
    let token = client.handshake.auth?.token;
    
    // Fallback to query params if standard auth is not used
    if (!token && client.handshake.query?.token) {
      token = client.handshake.query.token as string;
    }

    if (!token) return null;

    // Support standard Bearer prefix
    if (typeof token === "string" && token.startsWith("Bearer ")) {
      return token.substring(7);
    }
    return token as string;
  }
}
