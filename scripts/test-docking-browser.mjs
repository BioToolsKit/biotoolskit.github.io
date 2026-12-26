import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

const site = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    const target = resolve(ROOT, "." + pathname);
    if (target !== ROOT && !target.startsWith(ROOT + sep)) {
      response.writeHead(403).end("Forbidden");
      return;
    }
    const body = await readFile(target);
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[extname(target)] || "application/octet-stream",
      "Cache-Control": "no-store"
    });
    response.end(body);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

const listen = server => new Promise((resolveListen, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", () => {
    server.off("error", reject);
    resolveListen(server.address().port);
  });
});

const close = server => new Promise((resolveClose, reject) => {
  server.close(error => error ? reject(error) : resolveClose());
});

let browser;
let port;
const pageErrors = [];
let dockingPostCount = 0;
const jobId = "b".repeat(32);

try {
  port = await listen(site);
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on("pageerror", error => pageErrors.push(error.message));

  await page.route("http://127.0.0.1:54321/**", async route => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = {
      "Access-Control-Allow-Origin": request.headers().origin || "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Max-Age": "600",
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    };

    if (request.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers, body: "" });
      return;
    }
    if (url.pathname === "/v1/health" && request.method() === "GET") {
      await route.fulfill({
        status: 200, headers,
        body: JSON.stringify({ service: "BioToolsKit Dock", api_version: 1, paired: false })
      });
      return;
    }
    if (url.pathname === "/v1/pair" && request.method() === "POST") {
      await route.fulfill({
        status: 200, headers,
        body: JSON.stringify({ paired: true, token: "a".repeat(64) })
      });
      return;
    }
    if (url.pathname === "/v1/capabilities" && request.method() === "GET") {
      await route.fulfill({
        status: 200, headers,
        body: JSON.stringify({
          api_version: 1,
          stage: "job_execution_v1",
          job_submission_enabled: true,
          runner_version: "0.7.3",
          resources: { logical_cpu_count: 8, max_job_cpu: 8 },
          preparation_submission_enabled: true,
          pocket_prediction_enabled: false,
          structure_tools: { ligand_state_enumeration_enabled: true },
          preparation: { ligand_file_formats: ["sdf", "mol2", "pdb"] },
          operations: [
            "prepare_receptor", "prepare_ligand", "preparation_status",
            "enumerate_ligand_states"
          ]
        })
      });
      return;
    }
    if (url.pathname === "/v1/jobs" && request.method() === "POST") {
      dockingPostCount += 1;
      await route.fulfill({
        status: 202, headers,
        body: JSON.stringify({
          job: {
            job_id: jobId,
            status: "queued",
            created_at: new Date().toISOString(),
            files: [],
            affinities: []
          }
        })
      });
      return;
    }
    if (url.pathname === "/v1/jobs/" + jobId && request.method() === "GET") {
      await route.fulfill({
        status: 200, headers,
        body: JSON.stringify({
          job_id: jobId, status: "queued",
          created_at: new Date().toISOString(), files: [], affinities: []
        })
      });
      return;
    }
    await route.fulfill({
      status: 404, headers,
      body: JSON.stringify({ message: "Unexpected mocked runner request: " + request.method() + " " + url.pathname })
    });
  });

  // Homepage copy must reflect the implemented application, not an old roadmap state.
  await page.goto("http://127.0.0.1:" + port + "/index.html");
  const featuredStatus = page.locator(".tool-card-featured .status");
  assert.equal((await featuredStatus.innerText()).trim(), "Available");
  await page.getByText("Engine: AutoDock Vina 1.2.7", { exact: true }).waitFor();

  // The Dock page must not pre-populate a plausible-looking but unverified box.
  await page.goto("http://127.0.0.1:" + port + "/molecular-docking.html");
  const boxIds = [
    "docking-center-x", "docking-center-y", "docking-center-z",
    "docking-size-x", "docking-size-y", "docking-size-z"
  ];
  for (const id of boxIds) {
    assert.equal(await page.locator("#" + id).inputValue(), "", id + " should start blank");
  }
  const confirm = page.locator("#docking-box-confirmation");
  assert.equal(await confirm.isChecked(), false);

  // Connect to a mocked local Dock service so the form's real browser handlers run.
  await page.locator("#runner-url").fill("http://127.0.0.1:54321");
  await page.locator("#runner-pairing-code").fill("test-pairing-code");
  await page.locator("#runner-connect-button").click();
  await page.getByText("BioToolsKit Dock connected", { exact: true }).waitFor();
  assert.equal(await page.locator("#docking-submit-button").isDisabled(), false);

  const receptorAtom = (x, y, z) =>
    "ATOM      1 C    LIG A   1    " +
    [x, y, z].map(value => Number(value).toFixed(3).padStart(8, " ")).join("") +
    "  1.00  0.00     0.000 C\nEND\n";
  const atom = receptorAtom(1501, 1502, 1503);
  await page.locator("#docking-receptor-file").setInputFiles({
    name: "receptor.pdbqt", mimeType: "text/plain", buffer: Buffer.from(atom)
  });
  await page.locator("#docking-ligand-file").setInputFiles({
    name: "ligand.pdbqt", mimeType: "text/plain", buffer: Buffer.from(atom)
  });

  const values = {
    "docking-center-x": "1501", "docking-center-y": "1502", "docking-center-z": "1503",
    "docking-size-x": "15", "docking-size-y": "15", "docking-size-z": "15"
  };
  for (const [id, value] of Object.entries(values)) await page.locator("#" + id).fill(value);
  await page.getByText("Within receptor coordinate extent", { exact: true }).waitFor();
  assert.equal(await page.locator("#docking-receptor-range-x").innerText(), "1501.00 to 1501.00 Å");
  assert.equal(await page.locator("#docking-box-review-receptor-atoms").innerText(), "1");
  assert.equal(await page.locator("#docking-box-review-atoms-inside").innerText(), "1");
  assert.equal(await page.locator("#docking-box-review-nearest").innerText(), "0.00 Å");
  assert.equal(await page.locator("#docking-box-review-status").innerText(), "Within receptor coordinate extent");
  assert.ok(await page.locator("#docking-box-review-plot polygon").count() >= 1, "the Vina search box should render in the coordinate preview");

  // A box edit after confirmation must invalidate the prior confirmation.
  await confirm.check();
  await page.locator("#docking-center-x").fill("1501.5");
  assert.equal(await confirm.isChecked(), false, "editing box coordinates clears confirmation");

  // A search box placed away from the selected receptor must be rejected.
  await confirm.check();
  await page.locator("#docking-center-x").fill("1600");
  await page.getByText("Outside receptor coordinate extent", { exact: true }).waitFor();
  assert.equal(await page.locator("#docking-box-review-atoms-inside").innerText(), "0");
  assert.equal(await page.locator("#docking-box-review-nearest").innerText(), "91.50 Å");
  await confirm.check();
  await page.locator("#docking-form").evaluate(form =>
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  );
  await page.getByText(
    "The docking box does not overlap the receptor's coordinate extent. Move the box to cover the receptor or use a P2Rank suggestion.",
    { exact: true }
  ).waitFor();
  assert.equal(dockingPostCount, 0, "boxes outside receptor coordinates must never be submitted");
  await page.locator("#docking-center-x").fill("1501");

  // The browser-side settings validator must reject out-of-range dimensions.
  await page.locator("#docking-size-x").fill("51");
  await confirm.check();
  await page.locator("#docking-form").evaluate(form =>
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  );
  await page.getByText("Each binding-site box dimension must be between 1 and 50 Å.", { exact: true }).waitFor();
  assert.equal(dockingPostCount, 0, "invalid boxes must never be submitted");

  // A valid box still requires explicit confirmation.
  await page.locator("#docking-size-x").fill("15");
  await page.locator("#docking-form").evaluate(form =>
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  );
  await page.getByText(
    "Review the binding-site coordinates and dimensions, then confirm the box before docking.",
    { exact: true }
  ).waitFor();
  assert.equal(dockingPostCount, 0, "unconfirmed boxes must never be submitted");

  // Once confirmed, the same reviewed inputs can be submitted to the local service.
  await confirm.check();
  await page.locator("#docking-form").evaluate(form =>
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }))
  );
  await page.getByText("The docking job was submitted to your computer.", { exact: true }).waitFor();
  assert.equal(dockingPostCount, 1, "a reviewed and confirmed box should submit exactly one job");

  assert.deepEqual(pageErrors, [], "the Docking Studio should not produce uncaught browser errors");
  console.log("Passed: homepage availability, blank initial box, runner pairing, receptor-coordinate overlap, translated coordinates, box dimensions, confirmation reset, and confirmed local job submission.");
  await context.close();
} catch (error) {
  console.error("Dock browser regression check failed:", error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (site.listening) await close(site);
}
