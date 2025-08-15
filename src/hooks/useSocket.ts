import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export function useSocket(url: string, onEvent?: (type: string, payload: any) => void) {
  const ioRef = useRef<any>(null);

  useEffect(() => {
    const socket = io(url, { transports: ['websocket'] });
    ioRef.current = socket;
    
    socket.on('connect', () => onEvent?.('connect', {}));
    socket.on('disconnect', () => onEvent?.('disconnect', {}));
    socket.on('price_update', (msg: any) => onEvent?.('price_update', msg));
    socket.on('news', (msg: any) => onEvent?.('news', msg));
    socket.on('signal', (msg: any) => onEvent?.('signal', msg));
    
    return () => {
      try {
        socket?.disconnect();
      } catch (error) {
        console.error('Error disconnecting socket:', error);
      }
    };
  }, [url, onEvent]);

  return ioRef;
}


