import test, { after } from "node:test";
import assert from "node:assert/strict";

// db.js opens the database on import. Keep every test off the user's disk.
process.env.PAISE_DB_PATH = ":memory:";
const { db, provisionUser, countTransactions, saveSettings, getSettings } = await import("./db.js");
after(() => db.close());

test("returning users keep the same account and transaction count", () => {
  const first = provisionUser("0000000001");
  assert.equal(first.created, true);
  const count = countTransactions(first.user.id);
  assert.ok(count > 0);
  const next = provisionUser("0000000001");
  assert.equal(next.created, false);
  assert.equal(next.user.id, first.user.id);
  assert.equal(countTransactions(next.user.id), count);
});

test("partial settings updates stay within one account", () => {
  const a = provisionUser("0000000002").user.id;
  const b = provisionUser("0000000003").user.id;
  const original = getSettings(b);
  saveSettings(a, { privacyMode: !original.privacyMode });
  saveSettings(a, { tone: "Warm" });
  assert.deepEqual(getSettings(a), { privacyMode: !original.privacyMode, tone: "Warm" });
  assert.deepEqual(getSettings(b), original);
});
