function normalizePhone(input) {
  let p = String(input || "").replace(/[\s\-()]/g, "");
  if (p.startsWith("+91")) p = p.slice(3);
  else if (p.length === 12 && p.startsWith("91")) p = p.slice(2);
  else if (p.length === 11 && p.startsWith("0")) p = p.slice(1);
  return p;
}

const isValidPhone = (p) => /^[6-9]\d{9}$/.test(p);

module.exports = { normalizePhone, isValidPhone };
