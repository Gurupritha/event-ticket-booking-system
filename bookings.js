const express = require("express");
const crypto = require("crypto");
const db = require("../database");
const { authenticate } = require("../middleware/auth");
const router = express.Router();
router.use(authenticate);

const createBooking = db.transaction((userId,eventId,seats) => {
  const event = db.prepare("SELECT * FROM events WHERE id=?").get(eventId);
  if (!event) return { error: [404,"Event not found"] };
  if (new Date(`${event.date}T23:59:59`) < new Date()) return { error: [400,"Cannot book a past event"] };
  if (!Number.isInteger(seats) || seats <= 0) return { error: [400,"Seats must be a positive whole number"] };
  if (event.available_tickets < seats) return { error: [409,"Not enough seats available"] };
  const code = `BK-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
  const amount = Number((event.price * seats).toFixed(2));
  const result = db.prepare("INSERT INTO bookings(booking_code,user_id,event_id,seats,total_amount) VALUES(?,?,?,?,?)")
    .run(code,userId,eventId,seats,amount);
  db.prepare("UPDATE events SET available_tickets=available_tickets-? WHERE id=?").run(seats,eventId);
  return { id: result.lastInsertRowid, code, amount };
});

router.post("/", (req,res) => {
  const eventId = Number(req.body?.event_id);
  const seats = Number(req.body?.seats);
  if (!Number.isInteger(eventId) || eventId <= 0) return res.status(400).json({ message: "Valid event_id is required" });
  const result = createBooking(req.user.id,eventId,seats);
  if (result.error) return res.status(result.error[0]).json({ message: result.error[1] });
  res.status(201).json({ message: "Booking confirmed", bookingId: result.id, bookingCode: result.code, totalAmount: result.amount });
});

router.get("/mine", (req,res) => {
  const rows = db.prepare(`SELECT b.id,b.booking_code,b.seats,b.total_amount,b.status,b.created_at,
    e.id AS event_id,e.event_code,e.name AS event_name,e.date,e.location,e.price
    FROM bookings b JOIN events e ON e.id=b.event_id WHERE b.user_id=? ORDER BY b.id DESC`).all(req.user.id);
  res.json(rows);
});

router.post("/:id/cancel", (req,res) => {
  const cancel = db.transaction(() => {
    const booking = db.prepare("SELECT * FROM bookings WHERE id=? AND user_id=?").get(req.params.id,req.user.id);
    if (!booking) return { error: [404,"Booking not found"] };
    if (booking.status !== "confirmed") return { error: [409,"Booking is already cancelled"] };
    db.prepare("UPDATE bookings SET status='cancelled' WHERE id=?").run(booking.id);
    db.prepare("UPDATE events SET available_tickets=available_tickets+? WHERE id=?").run(booking.seats,booking.event_id);
    return { ok: true };
  });
  const result = cancel();
  if (result.error) return res.status(result.error[0]).json({ message: result.error[1] });
  res.json({ message: "Booking cancelled and seats restored" });
});
module.exports = router;
