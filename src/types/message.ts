export type MessageSender = "PLAYER" | "SIBLING" | "MOM" | "SYSTEM";

export type Message = {
  id: string;
  sender: MessageSender;
  content: string;
  timestamp: number;
};
