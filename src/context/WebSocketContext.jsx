import React, { createContext, useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import { Stomp } from '@stomp/stompjs';
import api from '../services/api';

export const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {
  const [stompClient, setStompClient] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const stompClientRef = useRef(null);

  useEffect(() => {
    // Determine backend base server URL dynamically via Axios configuration setup
    const wsBaseUrl = api.defaults.baseURL ? api.defaults.baseURL.replace(/\/api$/, '') : 'http://localhost:8080';
    const socket = new SockJS(`${wsBaseUrl}/ws`);
    const stompClient = Stomp.over(socket);
    
    stompClient.debug = () => {}; // Mute debugging messages to maintain a clean console log
    stompClientRef.current = stompClient;

    const token = localStorage.getItem('token');

    // Safe formatting check to make sure we don't accidentally double-prefix the token string
    const formatToken = (rawToken) => {
      if (!rawToken) return '';
      return rawToken.startsWith('Bearer ') ? rawToken : `Bearer ${rawToken}`;
    };

    stompClient.connect(
      { Authorization: formatToken(token) },
      () => {
        setIsConnected(true);
        setStompClient(stompClient); // ✅ Dispatches state changes down the React component tree
        console.log('📡 Real-time STOMP connection established successfully.');
      },
      (error) => {
        console.error('❌ STOMP pipeline connectivity breakdown:', error);
        setIsConnected(false);
        setStompClient(null);
      }
    );

    // Destructure network connections cleanly on unmount phase
    return () => {
      if (stompClientRef.current && stompClientRef.current.connected) {
        stompClientRef.current.disconnect(() => {
          console.log('🔌 Disconnected from telemetry stream channels.');
        });
      }
    };
  }, []);

  return (
    <WebSocketContext.Provider value={{ stompClient, isConnected }}>
      {children}
    </WebSocketContext.Provider>
  );
};