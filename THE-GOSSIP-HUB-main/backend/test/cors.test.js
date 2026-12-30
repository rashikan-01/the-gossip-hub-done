const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { parseAllowedOrigins, buildCorsOptions } = require("../config/cors");

function checkOrigin(originFn, origin) {
  return new Promise((resolve, reject) => {
    originFn(origin, (err, allowed) => {
      if (err) reject(err);
      else resolve(allowed);
    });
  });
}

describe("CORS configuration", () => {
  it("parses comma-separated origins, trims whitespace, removes trailing slashes, and drops blanks", () => {
    assert.deepEqual(
      parseAllowedOrigins(" https://app.vercel.app/ , , https://custom.example.com/// "),
      ["https://app.vercel.app", "https://custom.example.com"]
    );
    assert.deepEqual(parseAllowedOrigins(""), []);
    assert.deepEqual(parseAllowedOrigins(undefined), []);
  });

  it("throws in production when CLIENT_URL is missing or blank", () => {
    assert.throws(
      () => buildCorsOptions({ NODE_ENV: "production", CLIENT_URL: "" }),
      /CLIENT_URL must be set in production/
    );
    assert.throws(
      () => buildCorsOptions({ NODE_ENV: "production" }),
      /CLIENT_URL must be set in production/
    );
  });

  it("allows any origin only outside production when CLIENT_URL is unset", () => {
    const opts = buildCorsOptions({ NODE_ENV: "development" });
    assert.equal(opts.origin, true);
  });

  it("allows configured origins and requests without Origin, blocking others", async () => {
    const opts = buildCorsOptions({
      NODE_ENV: "production",
      CLIENT_URL: "https://gossip-hub.vercel.app/, https://www.gossiphub.in",
    });

    assert.equal(typeof opts.origin, "function");
    assert.equal(await checkOrigin(opts.origin, undefined), true);
    assert.equal(await checkOrigin(opts.origin, "https://gossip-hub.vercel.app"), true);
    assert.equal(await checkOrigin(opts.origin, "https://www.gossiphub.in"), true);
    assert.equal(await checkOrigin(opts.origin, "https://evil.example.com"), false);
    assert.deepEqual(opts.methods, ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);
    assert.deepEqual(opts.allowedHeaders, ["Content-Type", "Authorization"]);
  });
});
