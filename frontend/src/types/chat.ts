export interface Message {
  name: string;
  message: string;
  timestamp?: number;
}

export type WebSocketStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";
