import React from "react";
import { initialEvents } from "../data";
import { Link } from "react-router-dom";
import "./Customer.css";
import Navbar from "../components/Navbar";

export default function Customer() {
  const username = localStorage.getItem("username");

  return (
    <div className="customer-container">
        <Navbar />
      <header>
        <h1>Welcome, {username}</h1>
        <p>Browse and book your favorite events</p>
      </header>

      <div className="event-grid">
        {initialEvents.map((event) => (
          <div className="event-card" key={event.id}>
            <h3>{event.name}</h3>
            <p>Date: {event.date}</p>
            <p>Price: ${event.price}</p>
            <Link to="/book">
              <button>Book Ticket</button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
