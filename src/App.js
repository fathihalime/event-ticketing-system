import React, { useState } from "react";
import { initialEvents } from "./data";
import EventList from "./components/EventList";
import EventForm from "./components/EventForm";
import "./App.css";

function App() {
  const [events, setEvents] = useState(initialEvents);
  const [editEvent, setEditEvent] = useState(null);

  const addEvent = (event) => {
    setEvents([...events, { ...event, id: Date.now() }]);
  };

  const deleteEvent = (id) => {
    setEvents(events.filter((e) => e.id !== id));
  };

  const updateEvent = (updated) => {
    setEvents(events.map((e) => (e.id === updated.id ? updated : e)));
    setEditEvent(null);
  };

  return (
    <div className="container">
      <h1>Event Ticketing System</h1>

      <EventForm 
        addEvent={addEvent}
        updateEvent={updateEvent}
        editEvent={editEvent}
      />

      <EventList 
        events={events} 
        deleteEvent={deleteEvent} 
        setEditEvent={setEditEvent}
      />
    </div>
  );
}

export default App;
