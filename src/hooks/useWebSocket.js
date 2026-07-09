import { useContext, useEffect, useRef } from 'react';
import { WebSocketContext } from '../context/WebSocketContext';

/**
 * Custom hook to manage real-time STOMP topic subscriptions safely.
 * Handles automatic subscription lifecycle management on component mount/unmount.
 *
 * @param {string} topic - The destination topic to listen to (e.g., '/topic/track/1')
 * @param {function} onMessageReceived - Executed whenever a packet is pushed down the pipe
 */
export const useWebSocket = (topic, onMessageReceived) => {
  const context = useContext(WebSocketContext);

  if (!context) {
    throw new Error('useWebSocket hook must be nested inside a valid WebSocketProvider element.');
  }

  const { stompClient, isConnected } = context;
  
  // Keep a mutable reference to the callback to insulate the subscription from component re-renders
  const callbackRef = useRef(onMessageReceived);

  // Keep the reference synchronized with the latest incoming handler block
  useEffect(() => {
    callbackRef.current = onMessageReceived;
  }, [onMessageReceived]);

  useEffect(() => {
    if (!isConnected || !stompClient || !topic) return;

    console.log(`🛰️ Hook active: Subscribing to endpoint [${topic}]`);

    // Establish the target message stream connection
    const subscription = stompClient.subscribe(topic, (message) => {
      try {
        const payload = JSON.parse(message.body);
        if (callbackRef.current) {
          callbackRef.current(payload);
        }
      } catch (err) {
        console.error('❌ Failed to parse incoming payload message packet:', err);
      }
    });

    // Clean up subscription channels completely on unmount or topic swap phases
    return () => {
      if (subscription) {
        subscription.unsubscribe();
        console.log(`🔌 Safely severed subscription link from [${topic}]`);
      }
    };
  }, [isConnected, stompClient, topic]); // Removed onMessageReceived to prevent subscription thrashing

  return { isConnected, stompClient };
};