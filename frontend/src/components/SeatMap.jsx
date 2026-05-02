import React from 'react';
import './SeatMap.css';

const SeatMap = ({ seats, onSeatClick, myUserId }) => {
  // Group seats by floor
  const floor1 = Object.values(seats).filter(s => s.floor === 1);
  const floor2 = Object.values(seats).filter(s => s.floor === 2);

  const renderFloor = (floorSeats, floorName) => {
    return (
      <div className="floor-container">
        <h3 className="floor-title">{floorName}</h3>
        <div className="seat-grid">
          {floorSeats.map(seat => {
            const isMine = seat.userId === myUserId;
            let statusClass = seat.status;
            if (isMine) statusClass = 'mine';

            return (
              <div 
                key={seat.id}
                className={`seat ${statusClass} ${seat.zone.toLowerCase()}`}
                onClick={() => onSeatClick(seat)}
                title={`Seat ${seat.id} - ${seat.zone}`}
              >
                <div className="seat-inner">
                  {isMine && <span className="mine-indicator">📍</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="seat-map-wrapper">
      {renderFloor(floor1, "Level 1: The Grind Zone 💻")}
      {renderFloor(floor2, "Level 2: Deep Focus 🤫")}
    </div>
  );
};

export default SeatMap;
