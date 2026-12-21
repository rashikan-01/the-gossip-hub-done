// Run:  node --env-file=.env scripts/tableLink.js 7 https://example.com/menu
const { makeTableToken } = require("../utils/tableQr");

function main() {
  const [rawTable, rawUrl, ...extra] = process.argv.slice(2);
  if (!rawTable || !rawUrl || extra.length > 0) {
    throw new Error("Usage: node --env-file=.env scripts/tableLink.js <tableNumber> <menuUrl>");
  }

  if (!/^[1-9]\d*$/.test(rawTable)) {
    throw new Error("Table number must be a positive whole number");
  }

  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("Menu URL must be a valid http or https URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Menu URL must use http or https");
  }

  const token = makeTableToken(Number(rawTable));
  const params = new URLSearchParams(url.search);
  params.set("tableToken", token);
  url.search = params.toString();

  console.log(url.toString());
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
