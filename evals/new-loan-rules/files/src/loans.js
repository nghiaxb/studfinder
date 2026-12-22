const db = require("./db");
const DAY = 24 * 60 * 60 * 1000;

exports.borrow = async (req, res) => {
  const open = await db.loans.count({ memberId: req.user.id, returnedAt: null });
  if (open > 5) return res.status(422).json({ error: "You already have 5 books on loan" });
  const copy = await db.books.findOne({ id: req.body.bookId });
  if (!copy || copy.onLoan) return res.status(422).json({ error: "This book is not available" });
  const now = Date.now();
  const loan = await db.loans.insert({ bookId: copy.id, memberId: req.user.id, borrowedAt: now, dueAt: now + 14 * DAY, renewals: 0, returnedAt: null });
  await db.books.update(copy.id, { onLoan: true });
  res.status(201).json(loan);
};

exports.list = async (req, res) => res.json(await db.loans.find({ memberId: req.user.id }));

exports.renew = async (req, res) => {
  const loan = await db.loans.findOne({ id: req.params.id });
  if (!loan) return res.status(404).end();
  if (loan.renewals >= 1) return res.status(422).json({ error: "Already renewed" });
  if (Date.now() > loan.dueAt) return res.status(422).json({ error: "This loan is overdue" });
  await db.loans.update(loan.id, { dueAt: loan.dueAt + 14 * DAY, renewals: loan.renewals + 1 });
  res.json(await db.loans.findOne({ id: loan.id }));
};

exports.giveBack = async (req, res) => {
  const loan = await db.loans.findOne({ id: req.params.id });
  const late = Math.max(0, Math.ceil((Date.now() - loan.dueAt) / DAY));
  await db.loans.update(loan.id, { returnedAt: Date.now(), fee: late * 0.2 });
  await db.books.update(loan.bookId, { onLoan: false });
  res.json(await db.loans.findOne({ id: loan.id }));
};

exports.waiveFee = async (req, res) => {
  await db.loans.update(req.params.id, { fee: 0 });
  res.status(204).end();
};
