const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // allow all in dev
    methods: ["GET", "POST"]
  }
});

// Initialize dummy seat data
// 2 Floors, 30 seats each
const seats = {};
for (let f = 1; f <= 2; f++) {
  for (let s = 1; s <= 30; s++) {
    const seatId = `F${f}-S${s}`;
    let zone = 'General';
    if (s <= 10) zone = 'Computers';
    else if (s >= 20) zone = 'Quiet';

    seats[seatId] = {
      id: seatId,
      floor: f,
      status: 'available', // 'available', 'occupied', 'break'
      zone,
      userId: null,
      breakEndsAt: null,
      lastActive: null
    };
  }
}

// Helper to broadcast seat updates
const broadcastSeats = () => {
  io.emit('seats_update', seats);
};

// Periodic check for expired breaks and inactivity (Smart Exit)
setInterval(() => {
  const now = Date.now();
  let updated = false;

  Object.values(seats).forEach(seat => {
    if (seat.status === 'break' && seat.breakEndsAt) {
      if (now > seat.breakEndsAt) {
        // Break expired - Seat theft rule!
        console.log(`Seat ${seat.id} break expired. Emitting theft event.`);
        
        // Notify the specific user if possible. 
        // We'll broadcast a "seat_stolen" event which the client will check against their userId
        io.emit('seat_stolen', { seatId: seat.id, userId: seat.userId });
        
        seat.status = 'available';
        seat.userId = null;
        seat.breakEndsAt = null;
        updated = true;
      }
    } else if (seat.status === 'occupied' && seat.lastActive) {
      // Check 5 min inactivity rule
      if (now - seat.lastActive > 5 * 60 * 1000) {
        // Emit inactivity warning. We'll handle the warning logic on the client
        io.emit('inactivity_warning', { seatId: seat.id, userId: seat.userId });
        // Let's reset lastActive so we don't spam. Client must respond to keep it occupied.
        seat.lastActive = now; 
      }
    }
  });

  if (updated) {
    broadcastSeats();
  }
}, 10000); // Check every 10 seconds

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Send initial seat data
  socket.emit('seats_update', seats);

  socket.on('book_seat', ({ seatId, userId }) => {
    if (seats[seatId] && seats[seatId].status === 'available') {
      seats[seatId].status = 'occupied';
      seats[seatId].userId = userId;
      seats[seatId].lastActive = Date.now();
      broadcastSeats();
    } else {
      socket.emit('error_message', 'Seat is already taken!');
    }
  });

  socket.on('leave_seat', ({ seatId, userId }) => {
    if (seats[seatId] && seats[seatId].userId === userId) {
      seats[seatId].status = 'available';
      seats[seatId].userId = null;
      seats[seatId].breakEndsAt = null;
      broadcastSeats();
    }
  });

  socket.on('take_break', ({ seatId, userId, durationMins }) => {
    if (seats[seatId] && seats[seatId].userId === userId) {
      if (durationMins > 30) {
        socket.emit('error_message', 'I can’t wait for you that long 😤💔 choose a shorter break');
        return;
      }
      seats[seatId].status = 'break';
      seats[seatId].breakEndsAt = Date.now() + (durationMins * 60 * 1000);
      broadcastSeats();
    }
  });

  socket.on('return_from_break', ({ seatId, userId }) => {
    if (seats[seatId] && seats[seatId].userId === userId && seats[seatId].status === 'break') {
      seats[seatId].status = 'occupied';
      seats[seatId].breakEndsAt = null;
      seats[seatId].lastActive = Date.now();
      broadcastSeats();
    }
  });

  socket.on('keep_active', ({ seatId, userId }) => {
    if (seats[seatId] && seats[seatId].userId === userId) {
      seats[seatId].lastActive = Date.now();
      // Only broadcast if status changed (e.g. from break to active, though this is just 'keep alive')
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
