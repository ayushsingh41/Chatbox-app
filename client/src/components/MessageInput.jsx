import React, { useRef, useState } from 'react';
import { uploadFile } from '../utils/api';

export default function MessageInput({ onSend, socket, user, room }) {
  const [text, setText] = useState('');
  const fileRef = useRef();

  let typingTimer = null;
  function handleChange(v) {
    setText(v);
    if (socket) { socket.emit('typing'); if (typingTimer) clearTimeout(typingTimer); typingTimer = setTimeout(() => socket.emit('stop-typing'), 1200); }
  }

  async function sendText() {
    if (!text.trim()) return;
    const payload = { text: text.trim(), type: 'text', room };
    if (socket) socket.emit('send-message', payload);
    onSend && onSend(payload);
    setText('');
    if (socket) socket.emit('stop-typing');
  }

  async function handleFile(e) {
    const f = e.target.files[0];
    if (!f) return;
    const res = await uploadFile(f).catch(() => null);
    if (res && res.ok) {
      const url = (import.meta.env.VITE_API_URL || 'http://localhost:4000') + res.url;
      const type = f.type.startsWith('image/') ? 'image' : 'file';
      const payload = { text: f.name, type, meta: { url, name: f.name }, room };
      if (socket) socket.emit('send-message', payload);
      onSend && onSend(payload);
    } else {
      alert('Upload failed');
    }
  }

  return (
    <div className="input-area">
      <textarea rows={1} placeholder="Type a message..." value={text} onChange={e => handleChange(e.target.value)} />
      <input ref={fileRef} type="file" onChange={handleFile} style={{ display: 'none' }} />
      <button onClick={() => fileRef.current.click()} title="Attach">📎</button>
      <button onClick={sendText}>Send</button>
    </div>
  );
}
