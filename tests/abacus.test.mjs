import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";

let n = 0;
/** A fresh copy of the module, evaluated under the given settings. */
async function load({ deploy = "", node = "production", host }) {
  process.env.NEXT_PUBLIC_DEPLOY_ENV = deploy;
  process.env.NODE_ENV = node;
  if (host) globalThis.location = { hostname: host };
  else delete globalThis.location;
  return import(`../src/lib/abacus.ts?copy=${++n}`);
}
afterEach(() => {
  mock.restoreAll();
  mock.timers.reset();
});

describe("which counter is used", () => {
  for (const [name, env, real] of [
    ["live site", { deploy: "production", host: "example.vercel.app" }, true],
    ["preview deployment", { deploy: "preview", host: "example-git-x.vercel.app" }, false],
    ["production build on this computer", { host: "localhost" }, false],
    ["development", { node: "development", host: "localhost" }, false],
    ["live on another host", { host: "example.dev" }, true],
  ])
    test(`${name}: ${real ? "real" : "test"} counter`, async () => {
      const { NAMESPACE } = await load(env);
      assert.equal(!NAMESPACE.endsWith("-dev"), real);
    });
});

describe("click queue", () => {
  const settle = async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  };

  test("a click that timed out isn't sent twice", async () => {
    const { createHitQueue } = await load({ host: "localhost" });
    mock.timers.enable({ apis: ["setTimeout"] });
    const f = mock.method(globalThis, "fetch", async () => {
      throw new DOMException("late", "TimeoutError");
    });
    const q = createHitQueue("clicks", () => {});
    q.push();
    await settle();
    mock.timers.tick(10_000);
    await settle();
    assert.equal(f.mock.callCount(), 1);
    assert.equal(q.pending, 0);
  });

  test("gives up after five failures in a row", async () => {
    const { createHitQueue } = await load({ host: "localhost" });
    mock.timers.enable({ apis: ["setTimeout"] });
    const f = mock.method(globalThis, "fetch", async () => {
      throw new TypeError("offline");
    });
    const q = createHitQueue("clicks", () => {});
    q.push();
    for (let i = 0; i < 10; i++) {
      await settle();
      mock.timers.tick(3_000);
    }
    await settle();
    assert.equal(f.mock.callCount(), 5);
    assert.equal(q.pending, 0);
  });
});
