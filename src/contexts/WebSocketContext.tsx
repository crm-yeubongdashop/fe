import React, { createContext, useEffect, useState, useCallback } from 'react';
import useWebSocket from 'react-use-websocket';
import { useDispatch } from 'react-redux';
import { addNotification } from '../store/features/notification/slice';
import type { Notification as NotificationType } from '../store/features/notification/types';
import { useAuth } from '../hooks/useAuth';

export interface WebSocketContextType {
  isConnected: boolean;
  lastMessage: MessageEvent | null;
  sendMessage: (message: string) => void;
  messageHistory: WebSocketMessage[];
  clearHistory: () => void;
  connectionAttempts: number;
}

interface WebSocketMessage {
  type: string;
  payload: WebSocketNotificationPayload;
  timestamp: number;
}

interface WebSocketNotificationPayload {
  id: string;
  user_id?: string;
  event_type?: string;
  title?: string;
  message?: string;
  created_at?: string;
  updated_at?: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  metadata?: {
    id?: string;
    product_id?: string;
    order_id?: string;
    [key: string]: unknown;
  };
}

export const WebSocketContext = createContext<WebSocketContextType | null>(null);

// Maximum number of messages to keep in history
const MAX_HISTORY_LENGTH = 50;

export const WebSocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [messageHistory, setMessageHistory] = useState<WebSocketMessage[]>([]);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const dispatch = useDispatch();
  const { token } = useAuth();
  
  // Determine WebSocket URL from environment or default
  const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3000/api/ws';
  
  // Create connection URL with token
  const connectionUrl = token ? `${wsUrl}?token=${token}` : null;
  
  // Debug log the connection URL (without exposing full token)
  useEffect(() => {
    if (connectionUrl) {
      const tokenPreview = token ? `${token.substring(0, 10)}...` : 'none';
      console.log(`WebSocket attempting connection to: ${wsUrl}`);
      console.log(`Using token: ${tokenPreview}`);
    } else {
      console.log('WebSocket not connecting - no token available');
    }
  }, [connectionUrl, token, wsUrl]);
  
  // Setup WebSocket connection
  const { lastMessage, sendMessage } = useWebSocket(connectionUrl, {
    onOpen: () => {
      console.log('✅ WebSocket connection established successfully');
      setIsConnected(true);
      setConnectionAttempts(0);
    },
    onClose: (event) => {
      console.log(`🔴 WebSocket connection closed with code ${event.code}, reason: ${event.reason || 'No reason provided'}`);
      setIsConnected(false);
    },
    onError: (event) => {
      console.error('❌ WebSocket error:', event);
      setConnectionAttempts(prev => prev + 1);
    },
    onReconnectStop: (numAttempts) => {
      console.error(`❌ WebSocket reconnection stopped after ${numAttempts} attempts`);
    },
    shouldReconnect: (closeEvent) => {
      // Don't keep trying if we get a clear auth error
      if (closeEvent.code === 1008) {
        console.error('🔑 WebSocket authentication failed - check your token');
        return false;
      }
      return true;
    },
    reconnectAttempts: 10,
    reconnectInterval: (attemptNumber) => Math.min(Math.pow(2, attemptNumber) * 1000, 30000), // Exponential backoff
    retryOnError: true,
  });
  
  // Clear message history
  const clearHistory = useCallback(() => {
    setMessageHistory([]);
  }, []);
  
  // Process incoming WebSocket messages
  useEffect(() => {
    if (lastMessage) {
      try {
        console.log('📨 Received WebSocket message:', lastMessage.data);
        const data = JSON.parse(lastMessage.data);
        
        // Store message in history
        const message: WebSocketMessage = {
          type: data.type,
          payload: data.payload,
          timestamp: Date.now(),
        };
        
        setMessageHistory((prev) => {
          const updatedHistory = [message, ...prev];
          // Limit history length
          return updatedHistory.slice(0, MAX_HISTORY_LENGTH);
        });
        
        // Process notifications
        if (data.type === 'notification') {
          console.log('📣 Processing notification:', data.payload);
          // Process the notification based on its type
          const processedNotification = processNotification(data.payload);
          
          // Add the notification to the Redux store
          dispatch(addNotification(processedNotification));
          
          // Show desktop notification for high priority messages
          if (data.payload.priority === 'high' || data.payload.priority === 'urgent') {
            showDesktopNotification(data.payload);
          }
        }
      } catch (e) {
        console.error('❌ Failed to parse WebSocket message:', e);
      }
    }
  }, [lastMessage, dispatch]);

  // Process different notification types
  const processNotification = (payload: WebSocketNotificationPayload): NotificationType => {
    // Ensure we have a properly formatted notification
    const notification: NotificationType = {
      id: payload.id,
      user_id: payload.user_id || '',
      type: payload.event_type || 'system',
      title: payload.title || 'Notification',
      message: payload.message || '',
      is_read: false,
      redirect_url: getRedirectUrl(payload),
      created_at: payload.created_at || new Date().toISOString(),
      updated_at: payload.updated_at || new Date().toISOString(),
    };

    return notification;
  };

  // Show a desktop notification
  const showDesktopNotification = (payload: WebSocketNotificationPayload) => {
    if (!('Notification' in window)) {
      console.log('This browser does not support desktop notifications');
      return;
    }
    
    if (Notification.permission === 'granted') {
      new Notification(payload.title || 'New Notification', {
        body: payload.message,
        icon: '/logo192.png', // Make sure this path is correct
      });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification(payload.title || 'New Notification', {
            body: payload.message,
            icon: '/logo192.png',
          });
        }
      });
    }
  };

  // Get appropriate redirect URL based on notification type
  const getRedirectUrl = (payload: WebSocketNotificationPayload): string => {
    switch (payload.event_type) {
      case 'order_created':
      case 'order_status_changed':
      case 'order_payment_received':
      case 'order_shipped':
      case 'order_delivered':
      case 'order_cancelled':
        return `/orders/${payload.metadata?.id || ''}`;
      
      case 'product_created':
      case 'product_updated':
      case 'product_deleted':
      case 'product_price_changed':
        return `/products/${payload.metadata?.id || ''}`;
      
      case 'low_stock':
      case 'out_of_stock':
      case 'back_in_stock':
      case 'inventory_updated':
        return `/products/${payload.metadata?.product_id || ''}`;
      
      case 'user_registered':
      case 'user_login':
      case 'password_changed':
      case 'user_role_changed':
        return `/users/${payload.metadata?.id || ''}`;
      
      default:
        return '';
    }
  };
  
  // Re-establish connection when token changes
  useEffect(() => {
    if (token) {
      console.log('🔄 Token changed, reconnecting WebSocket');
      // The connection will be re-established automatically when the URL changes
    }
  }, [token]);
  
  return (
    <WebSocketContext.Provider value={{ 
      isConnected, 
      lastMessage, 
      sendMessage,
      messageHistory,
      clearHistory,
      connectionAttempts
    }}>
      {children}
    </WebSocketContext.Provider>
  );
}; 