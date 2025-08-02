'use client'
import { useState, useRef, useEffect, useCallback } from "react";
import useWebSocket from "../hooks/useWebSocket";
import { FaRegPaperPlane } from "react-icons/fa";

export default function Chat() {
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>(null);

  const {
    messages,
    typingUsers,
    isConnected,
    connect,
    sendMessage,
    sendTypingStatus,
  } = useWebSocket();

  const handleConnect = useCallback(() => {
    if (username.trim()) {
      connect(username);
    }
  }, [username, connect]);

  const handleSendMessage = useCallback(() => {
    if (message.trim() && username.trim()) {
      sendMessage(message);
      setMessage("");
      sendTypingStatus(false);
      setIsTyping(false);
    }
  }, [message, username, sendMessage, sendTypingStatus]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSendMessage();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);

    // Notify when user starts typing
    if (!isTyping && e.target.value) {
      sendTypingStatus(true);
      setIsTyping(true);
    }

    // Debounce typing notification
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        sendTypingStatus(false);
        setIsTyping(false);
      }
    }, 2000);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const formatTypingUsers = (users: string[]) => {
    if (users.length === 0) return null;
    if (users.length === 1) return `${users[0]} is typing...`;
    if (users.length === 2) return `${users[0]} and ${users[1]} are typing...`;
    return `${users[0]}, ${users[1]}, and ${
      users.length - 2
    } others are typing...`;
  };

  return (
    <div className="w-full max-w-md dark:text-black rounded-xl shadow-lg overflow-hidden flex flex-col h-[600px]">
      {/* Connection Panel */}
      <div className=" p-4 border-b">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isConnected}
            className="flex-grow px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your username"
          />
          <button
            onClick={handleConnect}
            disabled={isConnected || !username.trim()}
            className={`px-4 py-2 rounded-lg flex items-center justify-center gap-2 ${
              isConnected
                ? "bg-gray-500 text-white cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            <span className="fas fa-plug"></span>
            <span>{isConnected ? "Connected" : "Connect"}</span>
          </button>
        </div>
      </div>

      {/* Chat Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <span className="fas fa-comments"></span>
          <span>Spring Boot Chat</span>
        </h2>
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full ${
              isConnected ? "bg-green-500" : "bg-red-500"
            }`}
          ></span>
          <span className="text-sm">
            {isConnected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 my-8">
            {isConnected ? "Start chatting!" : "Connect to start chatting"}
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`mb-3 flex ${
                msg.sender === username ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`px-4 py-2 rounded-lg max-w-xs md:max-w-md ${
                  msg.type === "JOIN" || msg.type === "LEAVE"
                    ? "bg-gray-200 text-gray-700 text-center italic"
                    : msg.sender === username
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white border border-gray-200 rounded-bl-none"
                }`}
              >
                {msg.type === "CHAT" && (
                  <div className="text-xs font-semibold mb-1">
                    {msg.sender === username ? "You" : msg.sender}
                  </div>
                )}
                <div
                  className={`text-sm ${msg.type !== "CHAT" ? "text-xs" : ""}`}
                >
                  {msg.content}
                </div>
                {msg.type === "CHAT" && (
                  <div className="text-xs text-right mt-1 opacity-70">
                    {new Date(msg.timestamp || Date.now()).toLocaleTimeString(
                      [],
                      {
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        {typingUsers.length > 0 && (
          <div className="text-xs text-gray-500 italic mb-2">
            {formatTypingUsers(typingUsers)}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t bg-white">
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            disabled={!isConnected}
            className="flex-grow px-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={isConnected ? "Type a message..." : "Connect to chat"}
          />
          <button
            onClick={handleSendMessage}
            disabled={!isConnected || !message.trim()}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              !isConnected || !message.trim()
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white transform hover:scale-105"
            }`}
          >
            <FaRegPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
}
