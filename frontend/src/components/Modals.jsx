import React, { useState } from 'react';
import './Modals.css';

const Modals = ({
  bookingSeatId,
  setBookingSeatId,
  confirmBooking,
  showBreakModal,
  setShowBreakModal,
  takeBreak,
  showInactivePopup,
  keepActive,
  leaveSeat
}) => {
  const [customTime, setCustomTime] = useState('');
  const [breakError, setBreakError] = useState('');

  if (!bookingSeatId && !showBreakModal && !showInactivePopup) return null;

  const handleCustomBreak = () => {
    const mins = parseInt(customTime, 10);
    if (isNaN(mins) || mins <= 0) {
      setBreakError("Enter a valid time bestie 🙄");
      return;
    }
    if (mins > 30) {
      setBreakError("I can't wait for you that long 😤💔 choose a shorter break");
      return;
    }
    setBreakError('');
    takeBreak(mins);
    setCustomTime('');
  };

  return (
    <div className="modal-overlay animate-pop-in">
      
      {/* Booking Confirmation Modal */}
      {bookingSeatId && (
        <div className="modal-content glass-panel">
          <h2>Lock it in? 🔒</h2>
          <p>Ready to claim seat <strong>{bookingSeatId}</strong>?</p>
          <div className="modal-actions">
            <button className="btn btn-secondary" onClick={() => setBookingSeatId(null)}>Nah, cancel</button>
            <button className="btn btn-primary" onClick={confirmBooking}>Yes, let's go! 😤</button>
          </div>
        </div>
      )}

      {/* Inactivity Popup */}
      {showInactivePopup && (
        <div className="modal-content glass-panel inactive-modal">
          <h2>Heyyy 👀</h2>
          <p>Are you leaving or just taking a break?</p>
          <div className="modal-actions vertical">
            <button className="btn btn-danger" onClick={leaveSeat}>😔 Yes, I'm leaving</button>
            <button className="btn btn-primary" onClick={() => {
              keepActive();
            }}>😤 Done with work (Release seat)</button>
            <button className="btn btn-secondary" onClick={() => setShowBreakModal(true)}>😌 Just taking a break</button>
          </div>
        </div>
      )}

      {/* Break Mode Modal */}
      {showBreakModal && !showInactivePopup && (
        <div className="modal-content glass-panel break-modal">
          <h2>How long is the brain reset? 🧠✨</h2>
          <div className="break-options">
            <button className="btn btn-secondary" onClick={() => takeBreak(10)}>10 mins</button>
            <button className="btn btn-secondary" onClick={() => takeBreak(15)}>15 mins</button>
            <button className="btn btn-secondary" onClick={() => takeBreak(20)}>20 mins</button>
            <button className="btn btn-secondary" onClick={() => takeBreak(30)}>30 mins</button>
          </div>
          
          <div className="custom-time-input">
            <input 
              type="number" 
              placeholder="Custom mins..." 
              value={customTime}
              onChange={(e) => setCustomTime(e.target.value)}
              className="time-input"
            />
            <button className="btn btn-primary" onClick={handleCustomBreak}>Set</button>
          </div>
          {breakError && <p className="error-text">{breakError}</p>}
          
          <div className="modal-actions mt-4">
            <button className="btn btn-secondary" onClick={() => setShowBreakModal(false)}>Nevermind</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Modals;
