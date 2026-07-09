package com.delivery_system.config;

import com.delivery_system.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.util.StringUtils;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.List;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor // Injecting dependencies safely
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtTokenProvider jwtTokenProvider;
    private final UserDetailsService userDetailsService;

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic");
        registry.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOrigins(
                        "http://localhost:3000", 
                        "http://localhost:5173", 
                        "http://127.0.0.1:5173"
                )
                .withSockJS(); // Keeps your specified frontend origins intact
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        // This vital interceptor extracts JWT to populate Principal Context inside STOMP sessions
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

                if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
                    List<String> authorizationHeaders = accessor.getNativeHeader("Authorization");
                    
                    if (authorizationHeaders != null && !authorizationHeaders.isEmpty()) {
                        String rawToken = authorizationHeaders.get(0);
                        
                        if (StringUtils.hasText(rawToken) && rawToken.startsWith("Bearer ")) {
                            String jwtToken = rawToken.substring(7);
                            
                            if (jwtTokenProvider.validateToken(jwtToken)) {
                                String username = jwtTokenProvider.getUsernameFromJWT(jwtToken);
                                UserDetails userDetails = userDetailsService.loadUserByUsername(username);
                                
                                UsernamePasswordAuthenticationToken authentication = 
                                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                                
                                accessor.setUser(authentication); // Secures the WebSocket session with User Details
                            }
                        }
                    }
                }
                return message;
            }
        });
    }
}


//package com.delivery_system.config;
//
//import org.springframework.context.annotation.Configuration;
//import org.springframework.messaging.simp.config.MessageBrokerRegistry;
//import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
//import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
//import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
//
//@Configuration
//@EnableWebSocketMessageBroker
//public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
//
//    /**
//     * Configures the internal message broker options.
//     * This establishes the routing prefixes for inbound and outbound messages.
//     *
//     * @param registry the MessageBrokerRegistry to configure
//     */
//    @Override
//    public void configureMessageBroker(MessageBrokerRegistry registry) {
//        // Enable a simple memory-based message broker to carry messages back to the client
//        // Prefix destinations for outbound messages (e.g., frontend subscribes to /topic/package-tracking)
//        registry.enableSimpleBroker("/topic");
//
//        // Prefix for inbound messages bound for @MessageMapping methods in controllers
//        // (e.g., driver app sends data to /app/driver-location)
//        registry.setApplicationDestinationPrefixes("/app");
//    }
//
//    /**
//     * Registers STOMP endpoints mapping each to a specific URL and 
//     * configuring SockJS fallback options if native WebSockets aren't supported by a browser.
//     *
//     * @param registry the StompEndpointRegistry to configure
//     */
//    @Override
//    public void registerStompEndpoints(StompEndpointRegistry registry) {
//        // The handshake HTTP endpoint where clients connect to start websocket lifecycle
//        registry.addEndpoint("/ws")
//                .setAllowedOrigins(
//                        "http://localhost:3000", 
//                        "http://localhost:5173", 
//                        "http://127.0.0.1:5173"
//                )
//                .withSockJS(); // Enables SockJS fallback options for older browsers
//    }
//}