const { titleError } = require("./title");
const live = require("./db");

exports.create = async (req, res, db = live) => {
  const error = titleError(req.body.title);
  if (error) return res.status(422).json({ error });
  const { title, roomId, date } = req.body;
  res.status(201).json(await db.bookings.insert({ title, roomId, date, userId: req.user.id, status: "pending" }));
};

exports.approve = async (req, res) => {
  if (req.user.role !== "manager") return res.status(403).end();
  await live.bookings.update(req.params.id, { status: "approved" });
  res.status(204).end();
};

exports.decline = async (req, res) => {
  if (req.user.role !== "manager") return res.status(403).end();
  const b = await live.bookings.findOne({ id: req.params.id });
  if (b.status !== "pending") return res.status(422).json({ error: "Only a pending booking can be declined" });
  await live.bookings.update(b.id, { status: "declined" });
  res.status(204).end();
};

exports.cancel = async (req, res) => {
  const b = await live.bookings.findOne({ id: req.params.id });
  if (b.userId !== req.user.id) return res.status(403).end();
  if (["declined", "cancelled"].includes(b.status)) return res.status(422).json({ error: "This booking is closed" });
  await live.bookings.update(b.id, { status: "cancelled" });
  res.status(204).end();
};
