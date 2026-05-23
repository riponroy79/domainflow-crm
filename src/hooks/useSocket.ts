import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';

export const useSocket = (onUpdate: (data: any) => void) => {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Initializing socket connection
    // We use the same host as the window location
    const socket = io();
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to real-time server');
    });

    socket.on('entity_updated', (data) => {
      console.log('Real-time update received:', data);
      onUpdate(data);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from real-time server');
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [onUpdate]);

  return socketRef.current;
};
