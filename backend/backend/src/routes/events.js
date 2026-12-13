
const express = require("express");
const router = express.Router();

const db = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

// Get all events
router.get("/", (req, res) => {
  const events = db.prepare("SELECT * FROM events").all();

  res.status(200).json(events);
});

// Create a new event
router.post("/", authMiddleware, (req, res) => {
  const {
    name,
    description,
    date,
    location,
    available_tickets,
    price
  } = req.body;

  if (
    !name ||
    !date ||
    !location ||
    available_tickets == null ||
    price == null
  ) {
    return res.status(400).json({
      message: "All required fields must be provided"
    });
  }

  const result = db.prepare(`
    INSERT INTO events
    (name, description, date, location, available_tickets, price)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    name,
    description || "",
    date,
    location,
    available_tickets,
    price
  );

  res.status(201).json({
    message: "Event created successfully",
    eventId: result.lastInsertRowid
  });
});

// Update an event
router.put("/:id", authMiddleware, (req, res) => {
  const {
    name,
    description,
    date,
    location,
    available_tickets,
    price
  } = req.body;

  const result = db.prepare(`
    UPDATE events
    SET name = ?, description = ?, date = ?,
        location = ?, available_tickets = ?, price = ?
    WHERE id = ?
  `).run(
    name,
    description || "",
    date,
    location,
    available_tickets,
    price,
    req.params.id
  );

  if (result.changes === 0) {
    return res.status(404).json({
      message: "Event not found"
    });
  }

  res.status(200).json({
    message: "Event updated successfully"
  });
});

// Delete an event
router.delete("/:id", authMiddleware, (req, res) => {
  const result = db.prepare(
    "DELETE FROM events WHERE id = ?"
  ).run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({
      message: "Event not found"
    });
  }

  res.status(200).json({
    message: "Event deleted successfully"
  });
});

module.exports = router;
