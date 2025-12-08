const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Connection Config
const dbConfig = {
  host: "localhost",
  user: "root",
  password: "",
  multipleStatements: true,
};

let db;

function handleDisconnect() {
  db = mysql.createConnection(dbConfig);

  db.connect((err) => {
    if (err) {
      console.error("Error connecting to MySQL:", err);
      setTimeout(handleDisconnect, 2000);
    } else {
      console.log("Connected to MySQL server");
      initializeDatabase();
    }
  });

  db.on("error", (err) => {
    console.error("Database error:", err);
    if (err.code === "PROTOCOL_CONNECTION_LOST") {
      handleDisconnect();
    } else {
      throw err;
    }
  });
}

function initializeDatabase() {
  const initSql = `
    CREATE DATABASE IF NOT EXISTS event_ticketing;
    USE event_ticketing;
    
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      email VARCHAR(100) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer'
    );

    CREATE TABLE IF NOT EXISTS events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      date DATE NOT NULL,
      price DECIMAL(10, 2) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      event_id INT,
      quantity INT NOT NULL,
      total_price DECIMAL(10, 2) NOT NULL,
      booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (event_id) REFERENCES events(id)
    );

    -- Insert Admin if not exists
    INSERT IGNORE INTO users (username, email, password, role) VALUES 
    ('admin', 'admin@example.com', '123', 'admin');
  `;

  db.query(initSql, (err, result) => {
    if (err) {
      console.error("Error initializing database:", err);
    } else {
      console.log("Database initialized successfully!");
    }
  });
}

handleDisconnect();

// --- Auth Routes ---
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const sql = "SELECT * FROM users WHERE email = ? AND password = ?";

  db.query(sql, [email, password], (err, result) => {
    if (err) return res.status(500).json(err);
    if (result.length > 0) {
      return res.json({
        message: "Login successful",
        user: {
          id: result[0].id,
          username: result[0].username,
          role: result[0].role,
        },
      });
    } else {
      return res.status(401).json({ message: "Invalid credentials" });
    }
  });
});

app.post("/signup", (req, res) => {
  const { username, email, password } = req.body;
  const sql =
    "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)";
  const role = "customer";

  db.query(sql, [username, email, password, role], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res
          .status(400)
          .json({ message: "Username or Email already exists" });
      }
      return res.status(500).json(err);
    }
    return res.json({ message: "Signup successful" });
  });
});

// --- Event Routes ---
app.get("/events", (req, res) => {
  const sql = "SELECT * FROM events";
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    return res.json(data);
  });
});

app.post("/events", (req, res) => {
  const { name, date, price } = req.body;
  const sql = "INSERT INTO events (name, date, price) VALUES (?, ?, ?)";
  db.query(sql, [name, date, price], (err, result) => {
    if (err) return res.status(500).json(err);
    return res.json({
      message: "Event added",
      id: result.insertId,
      name,
      date,
      price,
    });
  });
});

app.put("/events/:id", (req, res) => {
  const { id } = req.params;
  const { name, date, price } = req.body;
  const sql = "UPDATE events SET name = ?, date = ?, price = ? WHERE id = ?";
  db.query(sql, [name, date, price, id], (err, result) => {
    if (err) return res.status(500).json(err);
    return res.json({ message: "Event updated" });
  });
});

app.delete("/events/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM events WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json(err);
    return res.json({ message: "Event deleted" });
  });
});

// --- Booking Routes ---
app.post("/book", (req, res) => {
  const { userId, eventId, quantity, total } = req.body;
  const sql =
    "INSERT INTO bookings (user_id, event_id, quantity, total_price) VALUES (?, ?, ?, ?)";

  db.query(sql, [userId, eventId, quantity, total], (err, result) => {
    if (err) return res.status(500).json(err);
    return res.json({ message: "Booking confirmed" });
  });
});

app.get("/bookings/:userId", (req, res) => {
  const { userId } = req.params;
  const sql = `
      SELECT b.id, e.name as eventName, e.date as eventDate, b.quantity, b.total_price as total 
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.user_id = ?
    `;
  db.query(sql, [userId], (err, data) => {
    if (err) return res.status(500).json(err);
    return res.json(data);
  });
});

app.get("/admin/bookings", (req, res) => {
  const sql = `
    SELECT b.id, u.username, u.email, e.name as eventName, b.quantity, b.total_price as total, b.booking_date
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN events e ON b.event_id = e.id
    ORDER BY b.booking_date DESC
  `;
  db.query(sql, (err, data) => {
    if (err) return res.status(500).json(err);
    return res.json(data);
  });
});

const PORT = 8081;
app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
