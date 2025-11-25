import React, { useState } from "react";
import EventForm from "../components/EventForm";
import EventList from "../components/EventList";
import { initialEvents } from "../data";
import "./Admin.css";
import Navbar from "../components/Navbar";

export default function Admin() {
  const [events, setEvents] = useState(initialEvents);
  const [editEvent, setEditEvent] = useState(null);
  const username = localStorage.getItem("username");

  const addEvent = (event) => setEvents([...events, event]);
  const updateEvent = (updated) => {
    setEvents(events.map((e) => (e.id === updated.id ? updated : e)));
    setEditEvent(null);
  };
  const deleteEvent = (id) => setEvents(events.filter((e) => e.id !== id));

  return (
    
    <div className="admin-container">
        <Navbar />
      <header>
        <h1>Welcome, {username} (Admin)</h1>
        <p>Manage your events below</p>
      </header>

      <section className="form-section">
        <EventForm addEvent={addEvent} updateEvent={updateEvent} editEvent={editEvent} />
      </section>

      <section className="list-section">
        <EventList events={events} deleteEvent={deleteEvent} setEditEvent={setEditEvent} />
      </section>
    </div>
  );
}
