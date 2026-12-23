exports.titleError = (title) => {
  const n = [...String(title ?? "").trim()].length;
  return n < 3 || n > 60 ? "Title must be 3 to 60 characters" : null;
};
