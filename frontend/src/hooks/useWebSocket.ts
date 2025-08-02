import { useState, useEffect, useCallback, useRef } from "react";
import { Client, Message } from "@stomp/stompjs";
import SockJS from "sockjs-client";

interface ChatMessage {
  sender: string;
  content: string;
  type: "CHAT" | "JOIN" | "LEAVE" | "TYPING";
  timestamp?: number;
}

export default function useWebSocket() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);
  const usernameRef = useRef<string>("");

  const connect = useCallback((username: string) => {
    usernameRef.current = username;

    const socket = new SockJS("http://localhost:8080/ws-chat");
    const stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    stompClient.onConnect = (frame) => {
      setIsConnected(true);

      // Subscribe to public messages
      stompClient.subscribe("/topic/public", (message) => {
        const receivedMessage: ChatMessage = JSON.parse(message.body);

        setMessages((prev) => [
          ...prev,
          {
            ...receivedMessage,
            timestamp: Date.now(),
          },
        ]);

        // Handle user join/leave
        if (
          receivedMessage.type === "JOIN" ||
          receivedMessage.type === "LEAVE"
        ) {
          // Update user list or show notifications
        }
      });

      // Subscribe to typing notifications
      stompClient.subscribe("/topic/typing", (message) => {
        const typingMessage: ChatMessage = JSON.parse(message.body);

        if (typingMessage.type === "TYPING") {
          setTypingUsers((prev) =>
            typingMessage.content === "true"
              ? [
                  ...prev.filter((u) => u !== typingMessage.sender),
                  typingMessage.sender,
                ]
              : prev.filter((u) => u !== typingMessage.sender)
          );
        }
      });

      // Notify others about new user
      stompClient.publish({
        destination: "/app/chat.addUser",
        body: JSON.stringify({
          sender: username,
          type: "JOIN",
        }),
      });
    };

    stompClient.onStompError = (frame) => {
      console.error("Broker reported error: " + frame.headers["message"]);
      console.error("Additional details: " + frame.body);
    };

    stompClient.onDisconnect = () => {
      setIsConnected(false);
    };

    stompClient.activate();
    clientRef.current = stompClient;

    return () => {
      if (stompClient.active) {
        stompClient.publish({
          destination: "/app/chat.addUser",
          body: JSON.stringify({
            sender: username,
            type: "LEAVE",
          }),
        });
        stompClient.deactivate();
      }
    };
  }, []);

  const sendMessage = useCallback((content: string) => {
    if (clientRef.current && clientRef.current.active) {
      clientRef.current.publish({
        destination: "/app/chat.sendMessage",
        body: JSON.stringify({
          sender: usernameRef.current,
          content: content,
          type: "CHAT",
        }),
      });
    }
  }, []);

  const sendTypingStatus = useCallback((isTyping: boolean) => {
    if (clientRef.current && clientRef.current.active) {
      clientRef.current.publish({
        destination: "/app/chat.typing",
        body: JSON.stringify({
          sender: usernameRef.current,
          content: isTyping ? "true" : "false",
          type: "TYPING",
        }),
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (clientRef.current?.active) {
        clientRef.current.deactivate();
      }
    };
  }, []);

  return {
    messages,
    typingUsers,
    isConnected,
    connect,
    sendMessage,
    sendTypingStatus,
  };
}
