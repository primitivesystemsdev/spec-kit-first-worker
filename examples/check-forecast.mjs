// Run with node --input-type=module on stdin in the reviewed 0.54.0 forecast-worker/.
// These identities and records simulate the application, not a sign-in system.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const input = Buffer.from('{ "seed": 2026, "stock": 350, "trials": 10000 }\n');
assert(readFileSync("sample.json").equals(input), "Check the original folder and unchanged sample.json");
const { createJobHandler } = await import("./first-job/route.mjs");
const original = { owner: "shop-a", key: "route-demo-1", input };
const expected = { trials: 10000, stockouts: 623, totalShortfall: 9774 };

async function read(owner, record) {
  const handle = createJobHandler({
    // In the app, authenticate and reload the approved snapshot on EVERY lookup.
    // Never use a caller-supplied owner, queue key or replacement input.
    lookup(_request, action) {
      if (action !== "read" || record.owner !== owner) return null;
      return { key: record.key, input: record.input };
    },
    selectResult(value) {
      assert.deepEqual(value, expected);
      return value;
    },
  });
  const reply = await handle(new Request("https://demo.invalid/forecast"));
  assert.equal(reply.headers.get("cache-control"), "private, no-store");
  return { code: reply.status, body: await reply.json() };
}

const saved = await read("shop-a", original);
if (saved.code === 202) {
  assert.deepEqual(saved.body, { status: "pending" });
} else {
  assert.equal(saved.code, 200, "Stop and check the original request. Do not save again.");
  assert.deepEqual(saved.body, { status: "succeeded", result: expected });
}

// Simulate a changed stock level in memory. The reviewed sample stays untouched.
const changed = Buffer.from(input.toString().replace('"stock": 350', '"stock": 351'));
assert.deepEqual(await read("shop-a", { ...original, input: changed }),
  { code: 409, body: { status: "conflict" } });
assert.deepEqual(await read("shop-b", original),
  { code: 404, body: { status: "not_found" } });
assert.deepEqual(await read("shop-a", original), saved);
console.log(`Original ${saved.code} ${saved.body.status}, changed input 409, other owner 404, original unchanged.`);
