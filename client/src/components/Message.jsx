import React from 'react';
import { formatDistanceToNow } from 'date-fns';

export default function Message({ message, isOwn }) {
  const time = message.createdAt ? formatDistanceToNow(new Date(message.createdAt), { addSuffix: true }) : '';
  return (
    <div className="msg-row">
      {!isOwn && <div style={{ width: 40, height: 40, borderRadius: 8, background: 'linear-gradient(90deg,#7c3aed,#06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{(message.from?.name || 'U').slice(0, 2)}</div>}
      <div className={`msg-bubble ${isOwn ? 'you' : 'other'}`}>
        <div style={{ fontSize: 14 }}>{message.text}</div>
        {message.meta?.url && message.type === 'image' && <img src={message.meta.url} alt="" style={{ marginTop: 8, maxWidth: '100%', borderRadius: 8 }} />}
        <div className="meta">{time}</div>
      </div>
    </div>
  );
}
