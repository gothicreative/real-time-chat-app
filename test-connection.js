const io = require('socket.io-client');

// Connect to the server
const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Connected to server');
  
  // Join chat
  socket.emit('join', { name: 'Test User' });
  
  // Send a test message
  setTimeout(() => {
    socket.emit('sendMessage', { content: 'Hello from test client!' });
  }, 1000);
});

socket.on('message', (message) => {
  console.log('Received message:', message);
});

socket.on('userJoined', (user) => {
  console.log('User joined:', user);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});