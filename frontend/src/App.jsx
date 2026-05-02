import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Map, Clock, LogOut } from 'lucide-react';
import SeatMap from './components/SeatMap';
import Modals from './components/Modals';
import Login from './components/Login';
import './App.css';

const SOCKET_URL = 'http://backend:3001';
const socket = io(SOCKET_URL);

function App() {
  const [myUserId, setMyUserId] = useState(null);
  const [seats, setSeats] = useState({});
  
  // Derive mySeat from seats
  const mySeat = myUserId ? Object.values(seats).find(s => s.userId === myUserId) : null;
  
  // Modal states
  const [bookingSeatId, setBookingSeatId] = useState(null);
  const [showBreakModal, setShowBreakModal] = useState(false);
  const [showInactivePopup, setShowInactivePopup] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    socket.on('seats_update', (updatedSeats) => {
      setSeats(updatedSeats);
    });

    const handleSeatStolen = ({ seatId, userId }) => {
      if (myUserId && userId === myUserId) {
        showToast("Oops 😭 someone stole your seat... they were more dedicated than you 📚💀 better luck next time", 'error');
      }
    };

    const handleInactivityWarning = ({ seatId, userId }) => {
      if (myUserId && userId === myUserId) {
        setShowInactivePopup(true);
      }
    };

    const handleErrorMessage = (msg) => {
      showToast(msg, 'error');
    };

    socket.on('seat_stolen', handleSeatStolen);
    socket.on('inactivity_warning', handleInactivityWarning);
    socket.on('error_message', handleErrorMessage);

    return () => {
      socket.off('seats_update');
      socket.off('seat_stolen', handleSeatStolen);
      socket.off('inactivity_warning', handleInactivityWarning);
      socket.off('error_message', handleErrorMessage);
    };
  }, [myUserId]);

  const showToast = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleSeatClick = (seat) => {
    if (seat.userId === myUserId) {
      // Clicked own seat
      return;
    }
    if (seat.status !== 'available') {
      showToast("Seat is already taken! 😤", 'error');
      return;
    }
    if (mySeat) {
      showToast("You already have a seat! Leave it first. 👀", 'error');
      return;
    }
    setBookingSeatId(seat.id);
  };

  const confirmBooking = () => {
    if (bookingSeatId) {
      socket.emit('book_seat', { seatId: bookingSeatId, userId: myUserId });
      setBookingSeatId(null);
      showToast("Seat locked in! 📍 your study era begins 😤📚", 'success');
    }
  };

  const leaveSeat = () => {
    if (mySeat) {
      socket.emit('leave_seat', { seatId: mySeat.id, userId: myUserId });
    }
    setShowInactivePopup(false);
  };

  const takeBreak = (mins) => {
    if (mySeat) {
      socket.emit('take_break', { seatId: mySeat.id, userId: myUserId, durationMins: mins });
      setShowBreakModal(false);
      setShowInactivePopup(false);
    }
  };

  const returnFromBreak = () => {
    if (mySeat) {
      socket.emit('return_from_break', { seatId: mySeat.id, userId: myUserId });
    }
  };

  const keepActive = () => {
    if (mySeat) {
      socket.emit('keep_active', { seatId: mySeat.id, userId: myUserId });
    }
    setShowInactivePopup(false);
  };

  // Calculate stats
  const totalSeats = Object.keys(seats).length;
  const availableSeats = Object.values(seats).filter(s => s.status === 'available').length;

  if (!myUserId) {
    return <Login onLogin={(username) => setMyUserId(username)} />;
  }

  return (
    <div className="app-container">
      <header className="header glass-panel">
        <div className="header-content">
          <h1>Library Hub ✨📚</h1>
          <div className="stats">
            <span className="stat-badge available">🟢 {availableSeats} Available</span>
            <span className="stat-badge total">🪑 {totalSeats} Total</span>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="layout-section">
          <div className="floor-selector">
            <h2>Floor Map 📍</h2>
            <div className="legend">
              <span><div className="dot available"></div> Available</span>
              <span><div className="dot occupied"></div> Occupied</span>
              <span><div className="dot break"></div> On Break</span>
            </div>
          </div>
          
          <SeatMap seats={seats} onSeatClick={handleSeatClick} myUserId={myUserId} />
        </div>

        <div className="sidebar">
          {mySeat ? (
            <div className="my-seat-card glass-panel animate-pop-in">
              <h2>My Seat 📍</h2>
              <div className="my-seat-details">
                <span className="seat-id">{mySeat.id}</span>
                <span className="seat-zone">{mySeat.zone} Zone</span>
              </div>
              
              {mySeat.status === 'break' ? (
                <div className="break-status">
                  <p>Taking a brain reset 🧠✨</p>
                  <button className="btn btn-primary w-full" onClick={returnFromBreak}>
                    I'm Back! 😤
                  </button>
                </div>
              ) : (
                <div className="seat-actions">
                  <button className="btn btn-secondary action-btn" onClick={() => setShowBreakModal(true)}>
                    <Clock size={18} /> Take Break
                  </button>
                  <button className="btn btn-danger action-btn" onClick={leaveSeat}>
                    <LogOut size={18} /> Leave Seat
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state glass-panel">
              <Map size={48} className="empty-icon" />
              <h3>No Seat Yet 👀</h3>
              <p>Click an available seat on the map to start your study era.</p>
            </div>
          )}
        </div>
      </main>

      <Modals 
        bookingSeatId={bookingSeatId}
        setBookingSeatId={setBookingSeatId}
        confirmBooking={confirmBooking}
        showBreakModal={showBreakModal}
        setShowBreakModal={setShowBreakModal}
        takeBreak={takeBreak}
        showInactivePopup={showInactivePopup}
        keepActive={keepActive}
        leaveSeat={leaveSeat}
      />

      {notification && (
        <div className={`toast glass-panel animate-slide-up ${notification.type}`}>
          {notification.message}
        </div>
      )}
    </div>
  );
}

export default App;
