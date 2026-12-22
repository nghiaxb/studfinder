const loans = require("./loans");
const { requireLogin } = require("./auth");

module.exports = (app) => {
  app.use("/loans", requireLogin);
  app.post("/loans", loans.borrow); // "Borrow" button on /books/:id
  app.get("/loans", loans.list); // "My loans" page
  app.post("/loans/:id/renew", loans.renew); // "Renew" button on "My loans"
  app.post("/loans/:id/return", loans.giveBack); // "Return" button on the librarian desk
  app.post("/loans/:id/waive", loans.waiveFee); // "Waive fee" button, shown to librarians
};
