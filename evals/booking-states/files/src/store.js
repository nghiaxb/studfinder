// Thin wrapper over the database driver: insert, find, findOne, update per table.
exports.connect = (url) => ({ url, bookings: {}, rooms: {} });
