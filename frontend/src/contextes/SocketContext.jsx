import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useUtilisateur } from './UtilisateurContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user, isAuthenticated } = useUtilisateur();

  useEffect(() => {
    if (isAuthenticated() && user?.entrepriseId) {
      // Create socket connection
      const newSocket = io('http://localhost:3000', {
        transports: ['websocket', 'polling']
      });

      // Join enterprise room
      newSocket.emit('join-enterprise', user.entrepriseId);

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        newSocket.disconnect();
      };
    } else if (socket) {
      // Disconnect if user is not authenticated or doesn't have enterprise
      socket.disconnect();
      setSocket(null);
    }
  }, [isAuthenticated(), user?.entrepriseId]);

  const value = {
    socket,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};