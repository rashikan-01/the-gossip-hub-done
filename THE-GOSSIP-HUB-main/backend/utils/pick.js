// Take only the allowed fields from req.body (stops users from sending extra fields).
module.exports = (obj, fields) => {
  const out = {};
  for (const f of fields) {
    if (obj && obj[f] !== undefined) out[f] = obj[f];
  }
  return out;
};
