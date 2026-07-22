import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext';
import { WebSocketProvider } from './context/WebSocketContext'; // <-- WebSocket Provider အား လှမ်းခေါ်ခြင်း
import './assets/index.css'; // Injecting Tailwind and Leaflet configurations globally
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* အိုကင်လုံခြုံရေး ဗဟိုချက်ဖြင့် အုပ်ပေးခြင်း */}
    <AuthProvider>
      {/* Real-time WebSockets မြေပုံစနစ် ချိတ်ဆက်မှုအတွက် အုပ်ပေးခြင်း */}
      <WebSocketProvider>
        <App />
      </WebSocketProvider>
    </AuthProvider>
  </React.StrictMode>
);