package com.vuthy.websocket_demo.controller;
//
/// /Controller layer for testing
/// / websocket connection
//
//import org.springframework.stereotype.Controller;
//import org.springframework.web.bind.annotation.GetMapping;
//
///**
// * Controller class for handling web requests.
// */
//@Controller
//public class HomeController {
//
//    /**
//     * Handles GET requests to the "/" endpoint.
//     *
//     * @return View name for the client page.
//     */
//    @GetMapping("/")
//    public String index() {
//        return "client";
//    }
//}

import com.vuthy.websocket_demo.domain.ChatMessage;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

@Controller
public class HomeController {

    /**
     * Handles sending chat messages to all connected clients.
     * - Receives messages sent to "/app/chat.sendMessage" (STOMP destination)
     * - Broadcasts them to all subscribers of "/topic/public"
     *
     * @param chatMessage The message object containing sender and content
     * @return The same message to be broadcast to all subscribers
     */
    @MessageMapping("/chat.sendMessage")
    @SendTo("/topic/public")
    public ChatMessage sendMessage(@Payload ChatMessage chatMessage) {
        return chatMessage;
    }

    /**
     * Handles new user connections:
     * - Stores the username in the WebSocket session
     * - Notifies all clients about the new user joining
     * - Automatically triggered when client subscribes to "/topic/public"
     *
     * @param chatMessage Contains the username of the joining user
     * @param headerAccessor Provides access to WebSocket session attributes
     * @return Modified message with JOIN type to notify all clients
     */
    @MessageMapping("/chat.addUser")
    @SendTo("/topic/public")
    public ChatMessage addUser(@Payload ChatMessage chatMessage,
                               SimpMessageHeaderAccessor headerAccessor) {
        // Store username in session for future reference
        headerAccessor.getSessionAttributes().put("username", chatMessage.getSender());

        // Convert message type to JOIN notification
        chatMessage.setType(ChatMessage.MessageType.JOIN);
        return chatMessage;
    }

    /**
     * Handles typing indicator notifications:
     * - Receives typing events from clients
     * - Broadcasts them only to "/topic/typing" subscribers
     * - Used to show "X is typing..." indicators in UI
     *
     * @param chatMessage Contains sender info and typing state (content="true"/"false")
     * @return The typing notification to be sent to typing subscribers
     */
    @MessageMapping("/chat.typing")
    @SendTo("/topic/typing")
    public ChatMessage typing(@Payload ChatMessage chatMessage) {
        return chatMessage;
    }
}