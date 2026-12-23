const db = require("./db");

// "Close room" and "Open room" on the Rooms page
exports.close = async (req, res) => {
  if (req.user.role !== "manager") return res.status(403).end();
  await db.rooms.update(req.params.id, { closed: true });
  for (const b of await db.bookings.find({ roomId: req.params.id })) {
    if (["pending", "approved"].includes(b.status)) await db.bookings.update(b.id, { status: "on_hold", heldFrom: b.status });
  }
  res.status(204).end();
};

exports.open = async (req, res) => {
  if (req.user.role !== "manager") return res.status(403).end();
  await db.rooms.update(req.params.id, { closed: false });
  for (const b of await db.bookings.find({ roomId: req.params.id, status: "on_hold" })) {
    await db.bookings.update(b.id, { status: b.heldFrom, heldFrom: null });
  }
  res.status(204).end();
};
