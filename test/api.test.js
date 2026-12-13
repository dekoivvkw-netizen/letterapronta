import { test, before, after } from "node:test";
import assert from "node:assert";
import { spawn } from "node:child_process";
const PORT = 10987, B = "http://127.0.0.1:" + PORT;
let p;
before(async () => { p = spawn("node", ["server.js"], { env: { ...process.env, PORT: String(PORT), GEMINI_API_KEY: "" }, stdio: "ignore" }); await new Promise(r => setTimeout(r, 800)); });
after(() => p.kill());
const post = (b, h = {}) => fetch(B + "/api/lettera", { method: "POST", headers: { "content-type": "application/json", ...h }, body: typeof b === "string" ? b : JSON.stringify(b) });
test("home e pagine SEO", async () => {
  const r = await fetch(B + "/"); assert.equal(r.status, 200); assert.match(await r.text(), /LetteraPronta/);
  assert.ok(r.headers.get("content-security-policy"));
  const s = await fetch(B + "/rimborso-volo"); assert.match(await s.text(), /value="rimborso-volo" selected/);
  assert.equal((await fetch(B + "/__proto__")).status, 404);
  assert.match(await (await fetch(B + "/sitemap.xml")).text(), /disdetta-palestra/);
});
test("validazione", async () => {
  assert.equal((await post({ tipo: "x", canale: "pec", destinatario: "a", dettagli: "abcdefghijklmnopqrstuvwxyz" })).status, 400);
  assert.equal((await post({ tipo: "altro", canale: "pec", destinatario: "a", dettagli: "corto" })).status, 400);
  assert.equal((await post({ tipo: "altro", canale: "pec", destinatario: "a", dettagli: "x".repeat(1501) })).status, 400);
  assert.equal((await post("{bad")).status, 400);
  assert.equal((await post({ tipo: "altro", canale: "pec", destinatario: "a", dettagli: "abcdefghijklmnopqrstuvwxyz" }, { origin: "https://evil.example" })).status, 403);
  assert.equal((await fetch(B + "/api/lettera", { method: "POST", headers: { "content-type": "text/plain" }, body: "x" })).status, 415);
});
test("senza chiave risponde 503, poi rate limit 429", async () => {
  const ok = { tipo: "altro", canale: "pec", destinatario: "Ditta", dettagli: "abcdefghijklmnopqrstuvwxyz" };
  const codes = [];
  for (let i = 0; i < 7; i++) codes.push((await post(ok)).status);
  assert.deepEqual(codes.slice(0, 5), [503, 503, 503, 503, 503]);
  assert.equal(codes[5], 429);
});
