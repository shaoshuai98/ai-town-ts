import { useEffect, useRef, useState } from 'react';
import { GameUpdate } from '../types/game';

interface UseWebSocketProps {
  onMessage?: (update: GameUpdate) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export function useWebSocket({ onMessage, onConnect, onDisconnect }: UseWebSocketProps = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isConnectingRef = useRef(false);

  useEffect(() => {
    let isActive = true;

    const connect = () => {
      // Prevent multiple connection attempts
      if (isConnectingRef.current || (wsRef.current && wsRef.current.readyState === WebSocket.OPEN)) {
        return;
      }

      isConnectingRef.current = true;
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      try {
        const socket = new WebSocket(wsUrl);
        wsRef.current = socket;

        socket.onopen = () => {
          if (!isActive) return;
          isConnectingRef.current = false;
          setIsConnected(true);
          setConnectionError(null);
          console.log('WebSocket connected');
          onConnect?.();
        };

        socket.onmessage = (event) => {
          if (!isActive) return;
          try {
            const update: GameUpdate = JSON.parse(event.data);
            onMessage?.(update);
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };

        socket.onclose = () => {
          if (!isActive) return;
          isConnectingRef.current = false;
          setIsConnected(false);
          console.log('WebSocket disconnected');
          onDisconnect?.();
          
          // Attempt to reconnect after 2 seconds
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
          }
          reconnectTimeoutRef.current = setTimeout(() => {
            if (isActive) {
              console.log('Attempting to reconnect WebSocket...');
              connect();
            }
          }, 2000);
        };

        socket.onerror = (error) => {
          if (!isActive) return;
          isConnectingRef.current = false;
          setConnectionError('WebSocket connection failed');
          // Remove the console.error for normal connection errors to reduce log spam
        };

      } catch (error) {
        isConnectingRef.current = false;
        setConnectionError('Failed to create WebSocket connection');
        console.error('WebSocket creation error:', error);
      }
    };

    connect();

    return () => {
      isActive = false;
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const sendMessage = (message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected');
    }
  };

  return { isConnected, connectionError, sendMessage };
}
