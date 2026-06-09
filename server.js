require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false
}));
app.use(flash());

// Global variables
app.use(async (req, res, next) => {
  res.locals.currentUserId = req.session.userId || null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  if (req.session.userId) {
    const User = require('./models/User');
    res.locals.currentUser = await User.findById(req.session.userId);
  } else {
    res.locals.currentUser = null;
  }
  next();
});

// Routes
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/projects', require('./routes/projects'));
app.use('/tasks', require('./routes/tasks'));

// Socket.io — Real-time notifications & task updates
io.on('connection', (socket) => {
  // Join project room
  socket.on('join-project', (projectId) => {
    socket.join(projectId);
  });

  // Real-time task update
  socket.on('task-updated', (data) => {
    io.to(data.projectId).emit('task-update', data);
  });

  // Real-time comment
  socket.on('new-comment', (data) => {
    io.to(data.projectId).emit('comment-added', data);
  });

  // Real-time notification
  socket.on('send-notification', (data) => {
    io.to(data.projectId).emit('notification', data);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
