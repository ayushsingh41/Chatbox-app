import React from 'react';

const rooms = [
  { id: 'global', name: 'General' },
  { id: 'design', name: 'Design' },
  { id: 'dev', name: 'Development' }
];

export default function Sidebar({ active, setActive }) {
  return (
    <aside className="sidebar">
      <h3>Rooms</h3>
      {rooms.map(r => (
        <button key={r.id}
          className={`room-btn ${active === r.id ? 'active' : ''}`}
          onClick={() => setActive(r.id)}>
          <div style={{ fontWeight: 600 }}>{r.name}</div>
          <div style={{ fontSize: 12, color: '#9fb0c6' }}>A premium room</div>
        </button>
      ))}
      <div style={{ marginTop: 'auto', fontSize: 12, color: '#9fb0c6' }}>Local preview image</div>
      <img src="/mnt/data/8a5d0d13-32f9-474d-905f-5551bb126270.png" alt="preview" style={{ width: '100%', borderRadius: 8, marginTop: 8, opacity: 0.9 }} />
    </aside>
  );
}
