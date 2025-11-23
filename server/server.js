// server/server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { nanoid } = require('nanoid');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' },
  maxHttpBufferSize: 1e7
});

const DB = path.join(__dirname, 'db.json');
function readDB() { if (!fs.existsSync(DB)) fs.writeFileSync(DB, JSON.stringify({ messages: [] }, null, 2)); return JSON.parse(fs.readFileSync(DB, 'utf8')); }
function writeDB(data) { fs.writeFileSync(DB, JSON.stringify(data, null, 2)); }
function addMessage(msg) { const db = readDB(); db.messages.push(msg); writeDB(db); }
function getMessages(limit = 200) { const db = readDB(); return db.messages.slice(-limit); }

// uploads
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${nanoid(6)}-${file.originalname}`)
});
const upload = multer({ storage });

app.use('/uploads', express.static(uploadsDir));

app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false });
  res.json({ ok: true, url: `/uploads/${req.file.filename}`, name: req.file.originalname, size: req.file.size });
});

app.get('/messages', (req, res) => {
  res.json({ ok: true, messages: getMessages(500) });
});

io.on('connection', socket => {
  console.log('connect', socket.id);

  socket.on('join-room', (room = 'global', user) => {
    socket.join(room);
    socket.data.user = user || { id: socket.id, name: 'Anonymous' };
    socket.data.room = room;
    socket.emit('recent-messages', getMessages(200).filter(m => (m.room || 'global') === room));
    socket.to(room).emit('user-joined', { user: socket.data.user });
  });

  socket.on('typing', () => {
    const room = socket.data.room || 'global';
    socket.to(room).emit('typing', { user: socket.data.user });
  });

  socket.on('stop-typing', () => {
    const room = socket.data.room || 'global';
    socket.to(room).emit('stop-typing', { user: socket.data.user });
  });

  socket.on('send-message', (payload) => {
    const message = {
      id: nanoid(12),
      text: payload.text || '',
      from: socket.data.user || { id: socket.id, name: 'Anonymous' },
      createdAt: Date.now(),
      room: payload.room || socket.data.room || 'global',
      type: payload.type || 'text',
      meta: payload.meta || {}
    };
    addMessage(message);
    io.to(message.room).emit('new-message', message);
  });

  socket.on('disconnect', () => {
    const room = socket.data.room; if (room) socket.to(room).emit('user-left', { user: socket.data.user });
    console.log('disconnect', socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server running on ${PORT}`));
