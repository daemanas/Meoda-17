import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import api, { storage } from '../lib/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const SocketContext = createContext(null);

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used inside SocketProvider');
  return ctx;
}

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);
  const [unread, setUnread] = useState(0);
  const socketRef = useRef(null);

  const fetchUnread = useCallback(async () => {
    if (!storage.getUserToken()) {
      setUnread(0);
      return;
    }
    try {
      const { data } = await api.get('/notifications/unread-count');
      setUnread(data.data.count || 0);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setSocket(null);
      setConnected(false);
      setUnread(0);
      return undefined;
    }

    fetchUnread();

    const instance = io({
      auth: { token: storage.getUserToken() },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = instance;
    setSocket(instance);

    instance.on('connect', () => setConnected(true));
    instance.on('disconnect', () => setConnected(false));
    instance.on('presence:count', ({ online }) => setOnlineCount(online || 0));

    instance.on('notification:new', (notification) => {
      setUnread((count) => count + 1);
      if (notification?.title) {
        toast.info(`${notification.title}: ${notification.message}`);
      }
    });

    return () => {
      instance.disconnect();
      socketRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const value = {
    socket,
    connected,
    onlineCount,
    unread,
    setUnread,
    refreshUnread: fetchUnread,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
