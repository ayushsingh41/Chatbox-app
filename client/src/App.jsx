import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';

// change if your backend runs elsewhere
const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export default function App() {
  const [socket, setSocket] = useState(null);
  const [user, setUser] = useState({ id: Date.now().toString(36), name: 'Guest' + Math.floor(Math.random() * 900), color: '#7c3aed' });
  const [room, setRoom] = useState('global');

  useEffect(() => {
    const s = io(SOCKET_URL, { autoConnect: false });
    setSocket(s);
    return () => s.disconnect();
  }, []);

  useEffect(() => {
    if (socket && user) {
      socket.connect();
      socket.emit('join-room', room, user);
    }
  }, [socket, user, room]);

  return (
    <div className="app">
      <Sidebar active={room} setActive={setRoom} />
      <div className="card">
        <Header user={user} />
        <ChatWindow socket={socket} user={user} room={room} />
      </div>
    </div>
  );
}
