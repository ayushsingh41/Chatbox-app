import React, { useEffect, useRef, useState } from 'react';
import Message from './Message';
import MessageInput from './MessageInput';
import { fetchMessages } from '../utils/api';

export default function ChatWindow({ socket, user, room }) {
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const listRef = useRef();

  useEffect(() => {
    (async () => {
      const res = await fetchMessages(room).catch(() => ({ ok: false, messages: [] }));
      if (res.ok) setMessages(res.messages);
    })();

    if (!socket) return;
    socket.on('recent-messages', recent => setMessages(recent));
    socket.on('new-message', m => setMessages(prev => [...prev, m]));
    socket.on('typing', ({ user: u }) => setTypingUsers(prev => ({ ...prev, [u.id]: u })));
    socket.on('stop-typing', ({ user: u }) => setTypingUsers(prev => { const c = { ...prev }; delete c[u.id]; return c; }));

    return () => {
      socket && socket.off('recent-messages');
      socket && socket.off('new-message');
      socket && socket.off('typing');
      socket && socket.off('stop-typing');
    };
  }, [socket, room]);

  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [messages, typingUsers]);

  // local fallback send (also used by MessageInput if no socket)
  function localSend(payload) {
    const m = {
      id: 'local-' + Date.now(),
      text: payload.text,
      from: { id: user.id, name: user.name },
      createdAt: Date.now(),
      room: payload.room || room,
      type: payload.type || 'text',
      meta: payload.meta || {}
    };
    setMessages(prev => [...prev, m]);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div ref={listRef} className="messages">
        {messages.map(m => <Message key={m.id} message={m} isOwn={m.from?.id === user.id} />)}
      </div>

      <div style={{ padding: '8px 12px' }}>
        <div className="typing">{Object.keys(typingUsers).length > 0 && `${Object.values(typingUsers).map(u => u.name).join(', ')} typing...`}</div>
        <MessageInput onSend={localSend} socket={socket} user={user} room={room} />
      </div>
    </div>
  );
}
