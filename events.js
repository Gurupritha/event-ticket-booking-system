const express = require("express");
const db = require("../database");
const { authenticate, requireAdmin } = require("../middleware/auth");
const router = express.Router();

const validEvent = (b) => b && b.name?.trim() && b.date && b.location?.trim() &&
  Number.isInteger(Number(b.total_seats ?? b.available_tickets)) &&
  Number(b.total_seats ?? b.available_tickets) >= 0 && Number(b.price) >= 0 && Number.isFinite(Number(b.price));

router.get("/", (req, res) => {
  const { search = "", location = "", date = "" } = req.query;
  const rows = db.prepare(`
    SELECT id,event_code,name,description,date,location,total_seats,available_tickets,price
    FROM events
    WHERE (name LIKE ? OR description LIKE ? OR event_code LIKE ?)
      AND location LIKE ? AND date LIKE ?
    ORDER BY date ASC
  `).all(`%${search}%`,`%${search}%`,`%${search}%`,`%${location}%`,`%${date}%`);
  res.json(rows);
});

router.get("/:id", (req, res) => {
  const event = db.prepare("SELECT * FROM events WHERE id=?").get(req.params.id);
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json(event);
});

router.post("/", authenticate, requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!validEvent(b)) return res.status(400).json({ message: "Provide valid name, date, location, seats and price" });
  const seats = Number(b.total_seats ?? b.available_tickets);
  const code = (b.event_code || `EVT-${Date.now()}`).trim().toUpperCase();
  try {
    const result = db.prepare(`INSERT INTO events(event_code,name,description,date,location,total_seats,available_tickets,price)
      VALUES(?,?,?,?,?,?,?,?)`).run(code,b.name.trim(),b.description || "",b.date,b.location.trim(),seats,seats,Number(b.price));
    res.status(201).json({ message: "Event created successfully", eventId: result.lastInsertRowid });
  } catch (e) {
    if (String(e.code).includes("SQLITE_CONSTRAINT")) return res.status(409).json({ message: "Event code already exists" });
    res.status(500).json({ message: "Could not create event" });
  }
});

router.put("/:id", authenticate, requireAdmin, (req, res) => {
  const b = req.body || {};
  if (!validEvent(b)) return res.status(400).json({ message: "Provide valid event details" });
  const seats = Number(b.total_seats ?? b.available_tickets);
  const booked = db.prepare("SELECT COALESCE(SUM(seats),0) AS count FROM bookings WHERE event_id=? AND status='confirmed'").get(req.params.id).count;
  if (seats < booked) return res.status(400).json({ message: "Total seats cannot be less than confirmed bookings" });
  const result = db.prepare(`UPDATE events SET name=?,description=?,date=?,location=?,total_seats=?,available_tickets=?,price=?,event_code=?
    WHERE id=?`).run(b.name.trim(),b.description || "",b.date,b.location.trim(),seats,seats-booked,Number(b.price),(b.event_code || `EVT-${req.params.id}`).trim().toUpperCase(),req.params.id);
  if (!result.changes) return res.status(404).json({ message: "Event not found" });
  res.json({ message: "Event updated successfully" });
});

router.delete("/:id", authenticate, requireAdmin, (req, res) => {
  const bookings = db.prepare("SELECT COUNT(*) AS count FROM bookings WHERE event_id=? AND status='confirmed'").get(req.params.id).count;
  if (bookings) return res.status(409).json({ message: "Cannot delete an event with confirmed bookings" });
  const result = db.prepare("DELETE FROM events WHERE id=?").run(req.params.id);
  if (!result.changes) return res.status(404).json({ message: "Event not found" });
  res.json({ message: "Event deleted successfully" });
});

router.post("/:id/seats", authenticate, requireAdmin, (req, res) => {
  const add = Number(req.body?.seats);
  if (!Number.isInteger(add) || add <= 0) return res.status(400).json({ message: "Seats must be a positive whole number" });
  const result = db.prepare("UPDATE events SET total_seats=total_seats+?, available_tickets=available_tickets+? WHERE id=?").run(add,add,req.params.id);
  if (!result.changes) return res.status(404).json({ message: "Event not found" });
  res.json({ message: "Seats added successfully" });
});

module.exports = router;
