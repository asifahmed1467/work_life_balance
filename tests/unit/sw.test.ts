// public/sw.js run against a fake service worker scope: routing and offline fallbacks.
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";

const source = readFileSync(new URL("../../public/sw.js", import.meta.url), "utf8");
const ORIGIN = "https://unwind.test";

type Req = { url: string; method: string; mode: string };
type Handler = (event: unknown) => void;

let handlers: Record<string, Handler>;
let stored: Map<string, Response>;
let online: boolean;
let fetched: string[];
let names: string[];
let deleted: string[];
let clients: Record<string, unknown>;

const absolute = (input: string | Req) => new URL(typeof input === "string" ? input : input.url, ORIGIN).href;

beforeEach(() => {
  handlers = {};
  stored = new Map();
  online = true;
  fetched = [];
  names = [];
  deleted = [];

  const fetchFake = async (input: string | Req) => {
    if (!online) throw new TypeError("offline");
    fetched.push(absolute(input));
    return new Response(`network ${new URL(absolute(input)).pathname}`, { status: 200 });
  };
  const match = async (input: string | Req) => stored.get(absolute(input))?.clone();
  const add = async (input: string) => void stored.set(absolute(input), await fetchFake(input));
  const cache = {
    match,
    put: async (input: string | Req, response: Response) => void stored.set(absolute(input), response),
    add,
    addAll: async (inputs: string[]) => void (await Promise.all(inputs.map(add))),
  };
  const caches = {
    open: async (name: string) => (names.push(name), cache),
    match,
    keys: async () => ["unwind-old", "unwind-b1"],
    delete: async (name: string) => (deleted.push(name), true),
  };
  // Node cannot resolve a relative redirect; a worker resolves it against its own origin.
  class FakeResponse extends Response {
    static redirect(url: string) {
      return Response.redirect(new URL(url, ORIGIN));
    }
  }
  clients = { claim: async () => {} };
  const self = {
    location: { origin: ORIGIN, href: `${ORIGIN}/sw.js?v=b1` },
    addEventListener: (type: string, handler: Handler) => (handlers[type] = handler),
    skipWaiting: async () => {},
    clients,
  };
  new Function("self", "caches", "fetch", "Response", source)(self, caches, fetchFake, FakeResponse);
});

/** The worker's answer, or undefined when it leaves the request to the browser. */
function request(path: string, { method = "GET", mode = "cors" } = {}) {
  let answer: Promise<Response> | undefined;
  handlers.fetch({
    request: { url: new URL(path, ORIGIN).href, method, mode },
    respondWith: (response: Promise<Response>) => (answer = response),
  });
  return answer;
}

/** Fires an extendable event and waits for what it promised. */
async function dispatch(type: string, data?: unknown) {
  let done: Promise<unknown> = Promise.resolve();
  handlers[type]({ data, waitUntil: (p: Promise<unknown>) => (done = p) });
  await done;
}

describe("service worker", () => {
  it("leaves other origins and non-GET requests alone", () => {
    expect(request("https://findahelpline.com/")).toBeUndefined();
    expect(request("/journal", { method: "POST" })).toBeUndefined();
  });

  it("answers audio from the cache once saved", async () => {
    await request("/audio/rain.wav");
    await request("/audio/rain.wav");
    expect(fetched).toHaveLength(1);
  });

  it("prefers the network for pages", async () => {
    await request("/sleep", { mode: "navigate" });
    await request("/sleep", { mode: "navigate" });
    expect(fetched).toHaveLength(2);
  });

  it("serves the saved page offline, and sends a page never saved to Home", async () => {
    await request("/", { mode: "navigate" });
    await request("/sleep", { mode: "navigate" });
    online = false;
    expect(await (await request("/sleep", { mode: "navigate" }))!.text()).toBe("network /sleep");
    const missing = await request("/nowhere", { mode: "navigate" });
    expect(missing!.headers.get("location")).toBe(`${ORIGIN}/`);
  });

  it("gives an error, not Home, for a missing non-page request offline", async () => {
    await request("/", { mode: "navigate" });
    online = false;
    expect((await request("/sleep?_rsc=abc"))!.type).toBe("error");
  });

  it("precaches pages and sounds on install", async () => {
    await dispatch("install");
    online = false;
    expect((await request("/audio/piano.wav"))!.status).toBe(200);
    for (const page of ["/journal", "/balance", "/onboarding", "/profile"]) {
      expect(await (await request(page, { mode: "navigate" }))!.text()).toBe(`network ${page}`);
    }
  });

  it("fails the install when pages cannot be fetched, so it is retried", async () => {
    online = false;
    await expect(dispatch("install")).rejects.toThrow();
  });

  it("names the cache after the build and removes older ones", async () => {
    await request("/sleep");
    await dispatch("activate");
    expect(names).toContain("unwind-b1");
    expect(deleted).toEqual(["unwind-old"]);
  });

  it("saves only build files that the page asks it to", async () => {
    await dispatch("message", { cache: [`${ORIGIN}/_next/static/chunks/howler.js`, `${ORIGIN}/journal`] });
    expect([...stored.keys()]).toEqual([`${ORIGIN}/_next/static/chunks/howler.js`]);
  });

  it("precaches the More screen and the fan and monsoon sounds", async () => {
    await dispatch("install");
    for (const path of ["/more", "/audio/fan.wav", "/audio/monsoon.wav"]) {
      expect(stored.has(`${ORIGIN}${path}`), path).toBe(true);
    }
  });

  /** Taps a notification with the given open windows; says what the worker did. */
  async function tap(windows: { focus: () => Promise<void> }[], data?: unknown) {
    const opened: string[] = [];
    let query: unknown;
    let closed = false;
    let done: Promise<unknown> = Promise.resolve();
    Object.assign(clients, {
      matchAll: async (options: unknown) => ((query = options), windows),
      openWindow: async (url: string) => void opened.push(url),
    });
    handlers.notificationclick({
      notification: { close: () => (closed = true), data },
      waitUntil: (p: Promise<unknown>) => (done = p),
    });
    await done;
    return { opened, query, closed };
  }

  it("closes the notification and focuses an open window", async () => {
    let focused = 0;
    const window = { focus: async () => void focused++ };
    const result = await tap([window, window]);
    expect(result.closed).toBe(true);
    expect(focused).toBe(1);
    expect(result.opened).toEqual([]);
    expect(result.query).toEqual({ type: "window", includeUncontrolled: true });
  });

  it("opens Unwind when no window is open", async () => {
    expect((await tap([])).opened).toEqual(["/"]);
    expect((await tap([], { url: "/sleep" })).opened).toEqual(["/sleep"]);
  });
});
