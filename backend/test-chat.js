const io = require('socket.io-client');

// Connect to the server
const socket = io('http://localhost:3000');

socket.on('connect', () => {
  console.log('Connected to server');
  
  // Join chat as a test user
  socket.emit('join', { name: 'Test User' });
  
  // Send a test message after a short delay
  setTimeout(() => {
    socket.emit('sendMessage', { content: 'Hello from test client!' });
  }, 1000);
});

socket.on('message', (message) => {
  console.log('Received message:', message);
});

socket.on('userJoined', (user) => {
  console.log('User joined:', user);
  
  // Send another message after user joins
  setTimeout(() => {
    socket.emit('sendMessage', { content: 'This is another test message!' });
  }, 500);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});

// Keep the process running for a while to see the results
setTimeout(() => {
  console.log('Test completed');
  socket.disconnect();
  process.exit(0);
}, 5000);