import { useContext, useEffect, useRef } from 'react';
import { WebSocketContext } from '../context/WebSocketContext';

/**
 * Custom hook to manage real-time STOMP topic subscriptions safely.
 */
export const useWebSocket = (topic, onMessageReceived) => {
  const context = useContext(WebSocketContext);

  if (!context) {
    throw new Error('useWebSocket hook must be nested inside a valid WebSocketProvider element.');
  }

  const { stompClient, isConnected } = context;
  
  // 💡 Callback function ကို component re-render ဖြစ်တိုင်း လိုင်းမပြတ်စေရန် ရည်ညွှန်းချက် (Ref) ထဲသိမ်းထားခြင်း
  const callbackRef = useRef(onMessageReceived);

  useEffect(() => {
    callbackRef.current = onMessageReceived;
  }, [onMessageReceived]);

  useEffect(() => {
    // isConnected သို့မဟုတ် stompClient သို့မဟုတ် topic မရှိသေးရင် ဘာမှမလုပ်ဘဲ စောင့်မည်
    if (!isConnected || !stompClient || !topic) return;

    console.log(`🛰️ Hook active: Subscribing to endpoint [${topic}]`);

    // Target channel သို့ ချိတ်ဆက်ခြင်း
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

    // 🛑 Component ကနေ ထွက်သွားချိန် သို့မဟုတ် Topic URL အမှန်တကယ် ပြောင်းလဲချိန်မှသာ လိုင်းဖြတ်မည်
    return () => {
      if (subscription) {
        subscription.unsubscribe();
        console.log(`🔌 Safely severed subscription link from [${topic}]`);
      }
    };
  }, [isConnected, stompClient, topic]); // 👈 ဤနေရာတွင် မလိုအပ်သော dependency များကို ဖယ်ရှားပြီး ဤ ၃ ခုသာ ထားရှိပါ။

  return { isConnected, stompClient };
};
/*import { useContext, useEffect, useRef } from 'react';
import { WebSocketContext } from '../context/WebSocketContext';

*
 * Custom hook to manage real-time STOMP topic subscriptions safely.
 * Handles automatic subscription lifecycle management on component mount/unmount.
 *
 * @param {string} topic - The destination topic to listen to (e.g., '/topic/track/1')
 * @param {function} onMessageReceived - Executed whenever a packet is pushed down the pipe
 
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
};*/