package com.vuthy.websocket_demo.configuration;
//// This is the configuration class for WebSocket
//// connections. It enables WebSocket and registers the
//// SocketConnectionHandler class as the handler for the
//// "/hello" endpoint. It also sets the allowed origins to
//// "*" so that other domains can also access the socket.
//
//import com.vuthy.websocket_demo.handlers.SocketConnectionHandler;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.web.socket.config.annotation.EnableWebSocket;
//import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
//import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
//
//// web socket connections is handled
//// by this class
//@Configuration
//@EnableWebSocket
//public class WebSocketConfig implements WebSocketConfigurer {
//
//    // Overriding a method which register the socket
//    // handlers into a Registry
//    @Override
//    public void registerWebSocketHandlers(
//            WebSocketHandlerRegistry webSocketHandlerRegistry)
//    {
//        // For adding a Handler we give the Handler class we
//        // created before with End point Also we are managing
//        // the CORS policy for the handlers so that other
//        // domains can also access the socket
//        webSocketHandlerRegistry
//                .addHandler(new SocketConnectionHandler(),"/hello")
//                .setAllowedOrigins("*");
//    }
//}
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker  // Enables WebSocket message handling, backed by a message broker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    /**
     * Configures the message broker:
     * - "/topic" for broadcast destinations (pub-sub)
     * - "/app" prefix for application destinations (routed to @MessageMapping methods)
     */
    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Enable a simple in-memory broker for destinations prefixed with "/topic"
        config.enableSimpleBroker("/topic");

        // Prefix for application destinations (routes to @MessageMapping methods)
        config.setApplicationDestinationPrefixes("/app");
    }

    /**
     * Registers STOMP endpoints:
     * - "/ws-chat" is the WebSocket connection endpoint
     * - Allows all origins (adjust for production!)
     * - Enables SockJS fallback options for browsers that don't support WebSocket
     */
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws-chat")  // Endpoint clients connect to
                .setAllowedOriginPatterns("*")  // ⚠️ In production, replace with specific origins
                .withSockJS();  // Enable SockJS fallback
    }
}