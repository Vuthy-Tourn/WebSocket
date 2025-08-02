package com.vuthy.websocket_demo.domain;

import lombok.Getter;
import lombok.Setter;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
public class ChatMessage {
    private String sender;
    private String content;
    private MessageType type;

    // Enum for message types
    public enum MessageType {
        CHAT, JOIN, LEAVE, TYPING
    }
}
