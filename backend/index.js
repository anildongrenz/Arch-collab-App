require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const { initDB } = require('./db/database');
const uploadRouter = require('./routes/upload');
const aiService = require('./services/ai');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Initialize database
initDB();

// Debug middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/upload', uploadRouter);
app.use('/api/admin', require('./routes/admin'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Track active users per team
const teamUsers = new Map(); // teamCode -> Set of users

// Track whiteboard state per team
const teamWhiteboards = new Map(); // teamCode -> Array of whiteboard objects

// Socket.io for real-time collaboration
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join team room
  socket.on('joinTeam', (data) => {
    const { teamCode, userName } = data;
    socket.join(teamCode);
    socket.teamCode = teamCode;
    socket.userName = userName;
    
    // Track user in team
    if (!teamUsers.has(teamCode)) {
      teamUsers.set(teamCode, new Set());
    }
    teamUsers.get(teamCode).add({ id: socket.id, name: userName });
    
    console.log(`User ${userName} (${socket.id}) joined team ${teamCode}`);
    
    // Broadcast user joined to team
    socket.to(teamCode).emit('userJoined', { 
      id: socket.id, 
      name: userName,
      users: Array.from(teamUsers.get(teamCode))
    });
    
    // Send current users to new joiner
    socket.emit('teamUsers', Array.from(teamUsers.get(teamCode)));
    
    // Send existing whiteboard state to new user
    socket.emit('requestWhiteboardSync');
  });

  // Handle whiteboard updates
  socket.on('whiteboardUpdate', (data) => {
    // Update team whiteboard state
    if (!teamWhiteboards.has(socket.teamCode)) {
      teamWhiteboards.set(socket.teamCode, []);
    }
    
    const whiteboardObjects = teamWhiteboards.get(socket.teamCode);
    const existingIndex = whiteboardObjects.findIndex(obj => obj.id === data.id);
    
    if (existingIndex >= 0) {
      whiteboardObjects[existingIndex] = data;
    } else {
      whiteboardObjects.push(data);
    }
    
    // Update AI context with new whiteboard state
    aiService.updateWhiteboardContext(socket.teamCode, whiteboardObjects);
    
    socket.to(socket.teamCode).emit('whiteboardUpdate', {
      ...data,
      updatedBy: socket.userName
    });
  });

  // Handle full whiteboard sync
  socket.on('whiteboardSync', (whiteboardState) => {
    // Update server-side state
    teamWhiteboards.set(socket.teamCode, whiteboardState);
    aiService.updateWhiteboardContext(socket.teamCode, whiteboardState);
    
    socket.to(socket.teamCode).emit('fullWhiteboardSync', whiteboardState);
  });

  // Handle user cursor movement
  socket.on('cursorMove', (data) => {
    socket.to(socket.teamCode).emit('userCursor', {
      userId: socket.id,
      userName: socket.userName,
      x: data.x,
      y: data.y
    });
  });

  // Handle object selection
  socket.on('objectSelect', (data) => {
    socket.to(socket.teamCode).emit('objectSelected', {
      userId: socket.id,
      userName: socket.userName,
      objectId: data.objectId
    });
  });

  // Handle object deselection
  socket.on('objectDeselect', (data) => {
    socket.to(socket.teamCode).emit('objectDeselected', {
      userId: socket.id,
      userName: socket.userName,
      objectId: data.objectId
    });
  });

  // Handle chat messages
  socket.on('chatMessage', async (data) => {
    const message = {
      id: Date.now(),
      user: data.user,
      message: data.message,
      timestamp: new Date().toISOString(),
      type: 'user'
    };
    
    // Broadcast to team
    io.to(socket.teamCode).emit('chatMessage', message);
    
    // Get AI facilitator response with whiteboard context
    setTimeout(async () => {
      const whiteboardObjects = teamWhiteboards.get(socket.teamCode) || [];
      const aiResponse = await aiService.generateFacilitatorResponse(
        data.message, 
        socket.teamCode, 
        whiteboardObjects
      );
      if (aiResponse) {
        io.to(socket.teamCode).emit('chatMessage', aiResponse);
      }
    }, 1500);
  });

  // Handle sticky note updates
  socket.on('stickyNoteUpdate', (data) => {
    // Update team whiteboard state
    if (!teamWhiteboards.has(socket.teamCode)) {
      teamWhiteboards.set(socket.teamCode, []);
    }
    
    const whiteboardObjects = teamWhiteboards.get(socket.teamCode);
    const existingIndex = whiteboardObjects.findIndex(obj => obj.id === data.id);
    
    if (existingIndex >= 0) {
      whiteboardObjects[existingIndex] = data;
    } else {
      whiteboardObjects.push(data);
    }
    
    // Update AI context with new whiteboard state
    aiService.updateWhiteboardContext(socket.teamCode, whiteboardObjects);
    
    socket.to(socket.teamCode).emit('stickyNoteUpdate', {
      ...data,
      updatedBy: socket.userName
    });
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    // Remove user from team tracking
    if (socket.teamCode && teamUsers.has(socket.teamCode)) {
      const users = teamUsers.get(socket.teamCode);
      const updatedUsers = Array.from(users).filter(user => user.id !== socket.id);
      
      if (updatedUsers.length === 0) {
        teamUsers.delete(socket.teamCode);
      } else {
        teamUsers.set(socket.teamCode, new Set(updatedUsers));
        // Broadcast user left to remaining team members
        socket.to(socket.teamCode).emit('userLeft', {
          id: socket.id,
          name: socket.userName,
          users: updatedUsers
        });
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});