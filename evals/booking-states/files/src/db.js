const { connect } = require("./store");
module.exports = connect(process.env.DATABASE_URL);
