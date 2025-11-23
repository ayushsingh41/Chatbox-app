import React from 'react';

export default function Header({ user }) {
  return (
    <div className="header">
      <div>
        <div className="title">ChatBox</div>
        <div style={{ fontSize: 12, color: '#9fb0c6' }}>Premium • Realtime</div>
      </div>
      <div className="user">
        <div style={{ fontWeight: 600 }}>{user.name}</div>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: user.color }} />
      </div>
    </div>
  );
}
