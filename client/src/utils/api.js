const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export async function fetchMessages(room = 'global') {
  try {
    const res = await fetch(`${BASE}/messages?room=${encodeURIComponent(room)}`);
    return await res.json();
  } catch {
    return { ok: false, messages: [] };
  }
}

export async function uploadFile(file) {
  const fd = new FormData();
  fd.append('file', file);

  try {
    const res = await fetch(`${BASE}/upload`, { method: 'POST', body: fd });
    return await res.json();
  } catch {
    return { ok: false };
  }
}
