/** The default heartbeat interval to use in milliseconds */
export const HEARTBEAT_INTERVAL = 10_000;

export type ConnectionPayloadServerData =
  | ConnectionPayload<"HELLO", { heartbeatInterval: number }>
  | ConnectionPayload<"DISCONNECT", { reason: "UNKNOWN" | "INVALID_OPCODE" | "" }>;

export type ConnectionPayload<OpCode extends string, Data> = {
  t: OpCode,
  d: Data,
};

/**
 * Represents an active connection
 */
export abstract class Connection {
  /** Last time we sent a heartbeat */
  protected lastHeartbeat: number | null = null;
  /** Last time the other end acknowledged the heartbeat */
  protected lastHeartbeatAck: number | null = null;

  /** Enqueues data to be sent to the other side */
  protected abstract send(data: ArrayBuffer): void;

  // TODO implement

}

export abstract class ClientConnection extends Connection {
  protected heartbeatTimeoutId: number | null = null;

  // TODO implement
}

export abstract class ServerConnection extends Connection {
  // TODO implement
}
