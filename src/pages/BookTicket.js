import React, { useState } from "react";
import Navbar from "../components/Navbar";
import { initialEvents } from "../data";
import "./BookTicket.css";

export default function BookTicket() {
  const [selectedEvent, setSelectedEvent] = useState(initialEvents[0].id);
  const [quantity, setQuantity] = useState(1);
  const [bookings, setBookings] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleBooking = () => {
    const event = initialEvents.find((e) => e.id === Number(selectedEvent));
    const booking = {
      eventName: event.name,
      eventDate: event.date,
      quantity: Number(quantity),
      total: event.price * Number(quantity),
    };

    setBookings([...bookings, booking]);
    setShowSuccess(true);
  };

  const handleBookAnother = () => {
    setQuantity(1);
    setSelectedEvent(initialEvents[0].id);
    setShowSuccess(false);
  };

  return (
    <>
      <Navbar />
      <div className="book-container">
        <div className="book-card">
          <h2>Book Tickets</h2>

          {showSuccess ? (
            <div>
              <p style={{ color: "#059669", fontWeight: "600", marginBottom: "20px" }}>
                Booking Confirmed! ✅
              </p>
              <button onClick={handleBookAnother}>Book Another Ticket</button>
            </div>
          ) : (
            <div>
              <label>Select Event</label>
              <select
                value={selectedEvent}
                onChange={(e) => setSelectedEvent(e.target.value)}
              >
                {initialEvents.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.name} - {event.date} - ${event.price}
                  </option>
                ))}
              </select>

              <label>Number of Tickets</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />

              <button onClick={handleBooking}>Confirm Booking</button>
            </div>
          )}

          <hr />

          <h3>Your Booking History (This session)</h3>
          {bookings.length === 0 ? (
            <p>No bookings yet.</p>
          ) : (
            <div className="history-list">
              {bookings.map((b, index) => (
                <div key={index} className="history-item">
                  <h4>{b.eventName}</h4>
                  <p>Date: {b.eventDate}</p>
                  <p>
                    Qty: {b.quantity} | Total: ${b.total}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
