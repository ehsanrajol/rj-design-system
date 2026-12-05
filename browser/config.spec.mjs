import { test, expect } from "@playwright/test";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { createStaticServer, resolvePath, ROOT } from "./serve.mjs";
import { examplePages } from "./pages.mjs";

test("package pins exact versions", () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  expect(pkg.devDependencies).toEqual({ "@axe-core/playwright": "4.14.1", "@playwright/test": "1.65.2" });
  expect(pkg.scripts["test:browser"]).toBe("playwright test");
  expect(pkg.scripts.test).toBe("node scripts/build.mjs --check && node --test test/*.test.mjs");
});

test("discovers all example pages", () => {
  const found = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith(".html")) found.push("/" + relative(ROOT, full).split(sep).join("/"));
    }
  };
  walk(join(ROOT, "examples"));
  expect(examplePages()).toEqual(found.sort());
  expect(examplePages().length).toBeGreaterThan(0);
});

test("serve rejects path traversal", async () => {
  expect(resolvePath("/../package.json")).toBeNull();
  expect(resolvePath("/%2e%2e/%2e%2e/etc/passwd")).toBeNull();
  const server = createStaticServer();
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}/%2e%2e/%2e%2e/etc/passwd`);
    expect(res.status).toBe(404);
    expect((await fetch(`http://127.0.0.1:${port}/package.json`)).status).toBe(200);
  } finally {
    server.close();
  }
});
