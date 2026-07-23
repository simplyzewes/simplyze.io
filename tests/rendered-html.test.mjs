import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Simplyze decision dashboard", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Decision Center \| Simplyze<\/title>/i);
  assert.match(html, /Three things need your attention/);
  assert.match(html, /What if you changed the plan/);
  assert.match(html, /Public demo/);
  assert.match(html, /synthetic data/i);
  assert.doesNotMatch(html, /Your site is taking shape/);
  assert.doesNotMatch(html, /codex-preview/);
});

test("includes accessible controls for filters and scenarios", async () => {
  const response = await render();
  const html = await response.text();

  assert.match(html, /aria-label="Dashboard filters"/);
  assert.match(html, /aria-label="Date range"/);
  assert.match(html, /type="range"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /role="img"/);
});
