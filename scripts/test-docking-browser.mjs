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

  const molecularViewerStub = String.raw`
window.__bt3dm = { viewers: [] };
window.$3Dmol = {
  createViewer(container) {
    const state = { models: [], boxes: [], lines: [], zooms: 0, rotations: 0, renders: 0, viewRestores: 0, zoomSelections: [] };
    const canvas = document.createElement("canvas");
    canvas.dataset.testMolecularCanvas = "true";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.insertBefore(canvas, container.firstChild);
    const viewer = {
      state,
      setBackgroundColor(color) { state.backgroundColor = color; },
      setDefaultCartoonQuality() {},
      clear() {
        state.models = [];
        state.boxes = [];
        state.lines = [];
      },
      addModel(data, format) {
        const atoms = data.split(/\r?\n/).filter(line =>
          line.startsWith("ATOM  ") || line.startsWith("HETATM")
        ).map(line => ({
          record: line.slice(0, 6).trim(),
          hetflag: line.startsWith("HETATM"),
          resn: line.slice(17, 20).trim(),
          chain: line.slice(21, 22).trim(),
          resi: line.slice(22, 26).trim(),
          elem: line.slice(76, 78).trim() || line.slice(12, 16).trim().replace(/[0-9]/g, "").slice(0, 1),
          x: Number(line.slice(30, 38)),
          y: Number(line.slice(38, 46)),
          z: Number(line.slice(46, 54))
        }));
        const model = {
          data, format, style: null, styleCalls: [], elementColors: null,
          getID() { return state.models.indexOf(this); },
          selectedAtoms(selection = {}) {
            const matches = (atom, spec) => {
              if (!spec || !Object.keys(spec).length) return true;
              if (spec.or) return spec.or.some(item => matches(atom, item));
              if (spec.and) return spec.and.every(item => matches(atom, item));
              if (spec.not && matches(atom, spec.not)) return false;
              if (spec.hetflag !== undefined && atom.hetflag !== spec.hetflag) return false;
              if (spec.resn !== undefined) {
                const allowed = Array.isArray(spec.resn) ? spec.resn : [spec.resn];
                if (!allowed.includes(atom.resn)) return false;
              }
              if (spec.predicate && !spec.predicate(atom)) return false;
              return true;
            };
            return atoms.filter(atom =>
              Number.isFinite(atom.x) && Number.isFinite(atom.y) && Number.isFinite(atom.z) &&
              matches(atom, selection)
            );
          },
          setStyle(selection, style, add = false) { this.styleCalls.push({ selection, style, add }); this.style = style; },
          setColorByElement(selection, colors) { this.elementColors = { selection, colors }; }
        };
        state.models.push(model);
        return model;
      },
      addBox(spec) { state.boxes.push(spec); },
      addLine(spec) { state.lines.push(spec); },
      zoomTo(selection = {}) { state.zooms += 1; state.zoomSelections.push(selection); },
      zoom() { state.zooms += 1; },
      rotate() { state.rotations += 1; },
      render() { state.renders += 1; },
      resize() {},
      getView() { return [0, 0, 0, 1, 0, 0, 0, 1]; },
      setView() { state.viewRestores += 1; }
    };
    window.__bt3dm.viewers.push(viewer);
    return viewer;
  }
};
`;
  await page.route(
    "https://cdn.jsdelivr.net/npm/3dmol@2.5.5/build/3Dmol-min.js",
    route => route.fulfill({
      status: 200,
      contentType: "application/javascript; charset=utf-8",
      body: molecularViewerStub
    })
  );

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

  // The refreshed mascot must be crisp and the installation entry point must
  // remain visible without scrolling at a standard 1280x720 desktop viewport.
  const welcomeMascot = page.locator(".docking-welcome-mascot img");
  const installSummary = page.locator("#dock-setup > summary");
  await welcomeMascot.waitFor({ state: "visible" });
  assert.match(await welcomeMascot.getAttribute("src"), /dock-mascot-kanna-720x1080\.avif/);
  await page.waitForFunction(() => {
    const img = document.querySelector(".docking-welcome-mascot img");
    return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
  }, null, { timeout: 15000 });
  const mascotQuality = await welcomeMascot.evaluate(img => ({
    complete: img.complete,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight
  }));
  assert.equal(mascotQuality.complete, true);
  assert.ok(mascotQuality.naturalWidth >= 720 && mascotQuality.naturalHeight >= 1080,
    "the supplied mascot should load from its 720x1080 high-resolution source");
  const mascotBounds = await welcomeMascot.boundingBox();
  const welcomeBubble = page.locator(".docking-hero-welcome-layout .docking-welcome-bubble.is-visible").first();
  await welcomeBubble.waitFor({ state: "visible", timeout: 10000 });
  const welcomeBubbleBounds = await welcomeBubble.boundingBox();
  const installBounds = await installSummary.boundingBox();

  const windowsP2RankCommandBox = page.locator("#pocket-install-command-text").locator("xpath=..");
  const windowsP2RankCommandLayout = await windowsP2RankCommandBox.evaluate(el => {
    const style = getComputedStyle(el);
    const code = el.querySelector("code");
    const codeStyle = getComputedStyle(code);
    return {
      whiteSpace: style.whiteSpace,
      overflowX: style.overflowX,
      overflowWrap: style.overflowWrap,
      codeDisplay: codeStyle.display,
      codeWhiteSpace: codeStyle.whiteSpace,
      codeOverflowWrap: codeStyle.overflowWrap,
      clientWidth: el.clientWidth,
      scrollWidth: el.scrollWidth
    };
  });
  assert.equal(windowsP2RankCommandLayout.whiteSpace, "pre-wrap");
  assert.equal(windowsP2RankCommandLayout.overflowX, "hidden");
  assert.equal(windowsP2RankCommandLayout.overflowWrap, "anywhere");
  assert.equal(windowsP2RankCommandLayout.codeDisplay, "block");
  assert.equal(windowsP2RankCommandLayout.codeWhiteSpace, "pre-wrap");
  assert.equal(windowsP2RankCommandLayout.codeOverflowWrap, "anywhere");
  assert.ok(windowsP2RankCommandLayout.scrollWidth <= windowsP2RankCommandLayout.clientWidth + 1,
    "the Windows P2Rank command box must not require horizontal scrolling");

  const initialViewportWidth = await page.evaluate(() => window.innerWidth);
  console.log("Bubble layout bounds", JSON.stringify({
    mascotBounds, welcomeBubbleBounds, installBounds, initialViewportWidth
  }));
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  const viewportWidth = await page.evaluate(() => window.innerWidth);
  assert.ok(mascotBounds && mascotBounds.width <= 190,
    "the hero mascot should stay compact rather than dominating the heading");
  assert.ok(installBounds && installBounds.y + installBounds.height <= viewportHeight,
    "the installation card should be visible on the first screen");
  assert.ok(welcomeBubbleBounds && mascotBounds &&
    welcomeBubbleBounds.x + welcomeBubbleBounds.width <= viewportWidth - 2,
    "the welcome bubble should fit fully inside the viewport to the right of the boy");
  assert.ok(welcomeBubbleBounds && mascotBounds &&
    welcomeBubbleBounds.x >= mascotBounds.x + mascotBounds.width - 32,
    "the speech-bubble tail should begin beside the boy without overlapping his artwork");
  const bubbleShape = await welcomeBubble.evaluate(async el => {
    const style = getComputedStyle(el);
    const match = style.backgroundImage.match(/url\(["']?(.*?)["']?\)/);
    if (!match) return null;
    const image = new Image();
    image.src = match[1];
    await image.decode();
    return {
      backgroundImage: style.backgroundImage,
      naturalWidth: image.naturalWidth,
      naturalHeight: image.naturalHeight,
      width: style.width,
      height: style.height,
      border: style.borderTopWidth,
      borderRadius: style.borderRadius,
      backgroundSize: style.backgroundSize
    };
  });
  assert.ok(bubbleShape, "the welcome callout should load its custom speech-bubble artwork");
  assert.match(bubbleShape.backgroundImage, /dock-welcome-speech-bubble\.svg/);
  assert.equal(bubbleShape.naturalWidth, 300);
  assert.equal(bubbleShape.naturalHeight, 180);
  assert.equal(bubbleShape.width, "135px");
  assert.equal(bubbleShape.height, "81px");
  assert.equal(bubbleShape.border, "0px");
  assert.equal(bubbleShape.borderRadius, "0px");
  assert.equal(bubbleShape.backgroundSize, "100% 100%");
  const speechAsset = await page.request.get(new URL(
    bubbleShape.backgroundImage.match(/url\(["']?(.*?)[\"']?\)/)[1],
    page.url()
  ).toString());
  assert.equal(speechAsset.status(), 200, "the custom speech-bubble artwork should load successfully");
  const speechAssetText = await speechAsset.text();
  assert.ok(speechAssetText.includes("M 31 12"));
  assert.ok(speechAssetText.includes("L 67 168"));
  assert.ok(speechAssetText.includes("L 95 141"));
  assert.ok(speechAssetText.includes("C 111 3 176 4 218 8"));
  const mascotGroup = page.locator(".docking-welcome-mascot");
  const mascotGroupTransform = await mascotGroup.evaluate(el => getComputedStyle(el).transform);
  assert.equal(mascotGroupTransform, "matrix(1, 0, 0, 1, -70, 14)",
    "shift only the mascot group slightly left to make space for the greeting bubble");
  const mascotImageOffset = await welcomeMascot.evaluate(el => ({
    position: getComputedStyle(el).position,
    top: getComputedStyle(el).top
  }));
  assert.deepEqual(mascotImageOffset, { position: "relative", top: "38px" },
    "move only the boy artwork down by about one centimetre without shifting the bubble");

  const pointer = page.locator(".docking-setup-row .docking-welcome-pointer");
  assert.equal(await pointer.isVisible(), true,
    "the supplied lime loop arrow should appear beside the mascot on desktop");
  assert.match(await pointer.getAttribute("src"), /dock-install-arrow-user-variant\.svg/);
  await page.waitForFunction(() => {
    const img = document.querySelector(".docking-setup-row .docking-welcome-pointer");
    return Boolean(img && img.complete && img.naturalWidth === 1516 && img.naturalHeight === 415);
  }, null, { timeout: 10000 });

  // The hero divider must land at the bottom edge of the current viewport,
  // leaving a deliberate breathing space below the install card.
  const hero = page.locator(".docking-page-hero");
  const heroBounds = await hero.boundingBox();
  const pointerBounds = await pointer.boundingBox();
  const mascotImageBounds = await welcomeMascot.boundingBox();
  console.log("Dock hero guide geometry", JSON.stringify({
    viewportWidth, mascotImageBounds, welcomeBubbleBounds, pointerBounds, installBounds
  }));
  const tagItems = await page.locator(".docking-page-tags > span").all();
  const tagBounds = await Promise.all(tagItems.map(item => item.boundingBox()));

  const paragraphFontSize = await page.locator(".docking-hero-copy > p").evaluate(el => getComputedStyle(el).fontSize);
  const tagSpacing = await page.locator(".docking-hero-copy .docking-page-tags").evaluate(el => getComputedStyle(el).marginTop);
  const heroHeadingMetrics = await page.locator(".docking-hero-copy h1").evaluate(el => {
    const style = getComputedStyle(el);
    return { fontSize: parseFloat(style.fontSize), lineHeight: parseFloat(style.lineHeight), letterSpacing: style.letterSpacing };
  });
  const paragraphMetrics = await page.locator(".docking-hero-copy > p").evaluate(el => {
    const style = getComputedStyle(el);
    return { fontSize: parseFloat(style.fontSize), lineHeight: parseFloat(style.lineHeight) };
  });
  assert.ok(heroBounds && heroBounds.y <= 2 &&
    Math.abs(heroBounds.y + heroBounds.height - viewportHeight) <= 3,
    "the hero divider should sit at the bottom edge of the first viewport");
  assert.ok(installBounds && heroBounds &&
    heroBounds.y + heroBounds.height - (installBounds.y + installBounds.height) >= 80,
    "leave a visible gap between the installation card and the hero divider");
  assert.ok(pointerBounds && tagBounds.length > 0 &&
    tagBounds.every(tag => !tag ||
      pointerBounds.x >= tag.x + tag.width ||
      pointerBounds.x + pointerBounds.width <= tag.x ||
      pointerBounds.y >= tag.y + tag.height ||
      pointerBounds.y + pointerBounds.height <= tag.y),
    "the pointer must not overlap any visible feature-tag pill");
  assert.ok(pointerBounds && mascotImageBounds &&
    (mascotImageBounds.x + mascotImageBounds.width / 2) -
      (pointerBounds.x + pointerBounds.width / 2) >= 70 &&
    (mascotImageBounds.x + mascotImageBounds.width / 2) -
      (pointerBounds.x + pointerBounds.width / 2) <= 110,
    "the curved arrow should sit clearly to the left of the mascot rather than beneath his center");
  assert.ok(pointerBounds && mascotImageBounds &&
    pointerBounds.x + pointerBounds.width <= mascotImageBounds.x + 45,
    "the arrow should remain alongside the boy's left side without crossing his body");
  assert.ok(pointerBounds && mascotImageBounds &&
    pointerBounds.y >= mascotImageBounds.y + mascotImageBounds.height * 0.65 &&
    pointerBounds.y + pointerBounds.height >= mascotImageBounds.y + mascotImageBounds.height * 0.9,
    "the arrow should occupy the lower area beneath the boy rather than beside his upper body");
  assert.ok(pointerBounds && installBounds &&
    installBounds.y - (pointerBounds.y + pointerBounds.height) >= -12 &&
    installBounds.y - (pointerBounds.y + pointerBounds.height) <= 55,
    "the restored down-left arrow should point toward the installation panel without touching it");
  const pointerStyle = await pointer.evaluate(img => {
    const style = getComputedStyle(img);
    return { width: style.width, height: style.height, transform: style.transform };
  });
  assert.equal(pointerStyle.width, "86px");
  assert.equal(pointerStyle.height, "24px");
  const pointerMatrix = pointerStyle.transform.match(/matrix\(([^)]+)\)/);
  assert.ok(pointerMatrix, "the restored curved arrow should retain its down-left rotation");
  const matrixValues = pointerMatrix[1].split(",").map(Number);
  assert.ok(matrixValues[1] < -0.7 && matrixValues[2] > 0.7,
    "the restored arrowhead should point down-left toward the installation panel");
  assert.ok(pointerBounds && pointerBounds.height > pointerBounds.width,
    "the reduced horizontal arrow should retain its diagonal footprint");
  assert.equal(paragraphFontSize, "18px",
    "restore the earlier Dock paragraph font size");
  assert.equal(tagSpacing, "36px",
    "give the Dock feature tags more breathing room");
  assert.ok(heroHeadingMetrics.lineHeight / heroHeadingMetrics.fontSize >= 1.21,
    "use a more open heading line height without changing its font size");
  assert.equal(heroHeadingMetrics.letterSpacing, "-1.2px",
    "reduce compressed heading letter spacing");
  assert.ok(paragraphMetrics.lineHeight / paragraphMetrics.fontSize >= 1.99,
    "give the supporting paragraph a more open line height");


  const viewerToggle = page.locator("#docking-molecular-viewer-toggle");
  const viewerPanel = page.locator("#docking-molecular-review");
  const sourceSelect = page.locator("#docking-molecular-source");
  assert.equal(await viewerPanel.isHidden(), true, "the molecular viewer should be collapsed on initial load");
  assert.equal(await viewerToggle.getAttribute("aria-expanded"), "false");
  assert.equal(await viewerToggle.isDisabled(), true, "the Step 03 viewer toggle follows the Dock form's local-runner connection state");
  assert.equal(await page.evaluate(() => window.__bt3dm.viewers.length), 0, "the WebGL viewer should initialize only after the user opens it");
  const boxIds = [
    "docking-center-x", "docking-center-y", "docking-center-z",
    "docking-size-x", "docking-size-y", "docking-size-z"
  ];
  for (const id of boxIds) {
    assert.equal(await page.locator("#" + id).inputValue(), "", id + " should start blank");
  }
  const confirm = page.locator("#docking-box-confirmation");
  assert.equal(await confirm.isChecked(), false);
  assert.equal(
    await confirm.evaluate(el => getComputedStyle(el.closest(".docking-box-confirmation")).color),
    "rgb(239, 116, 116)",
    "the review instruction should be red until the box is confirmed"
  );

  // Connect to a mocked local Dock service so the form's real browser handlers run.
  await page.locator("#runner-url").fill("http://127.0.0.1:54321");
  await page.locator("#runner-pairing-code").fill("test-pairing-code");
  await page.locator("#runner-connect-button").click();
  await page.getByText("BioToolsKit Dock connected", { exact: true }).waitFor();
  assert.equal(await page.locator("#docking-submit-button").isDisabled(), false);
  await confirm.check();
  assert.equal(await confirm.isChecked(), true);
  assert.equal(
    await confirm.evaluate(el => el.closest(".docking-box-confirmation").classList.contains("is-confirmed")),
    true,
    "checking the box should mark the review instruction as confirmed"
  );
  assert.equal(
    await confirm.evaluate(el => getComputedStyle(el.closest(".docking-box-confirmation")).color),
    "rgb(112, 183, 255)",
    "the review instruction should change to blue when confirmed"
  );
  await confirm.uncheck();
  assert.equal(
    await confirm.evaluate(el => getComputedStyle(el.closest(".docking-box-confirmation")).color),
    "rgb(239, 116, 116)"
  );
  assert.equal(await viewerToggle.isDisabled(), false);
  await viewerToggle.click();
  await page.getByText("Choose a structure to display", { exact: true }).waitFor();
  assert.equal(await viewerPanel.isVisible(), true);
  assert.equal(await viewerToggle.getAttribute("aria-expanded"), "true");
  assert.equal(await page.locator("#docking-molecule-placeholder").isVisible(), true);
  const compactViewerHeight = await page.locator("#docking-molecule-canvas").evaluate(el => el.getBoundingClientRect().height);
  assert.ok(compactViewerHeight <= 360 && compactViewerHeight >= 280, "the expanded molecular viewer should be compact enough to keep the box fields nearby");

  const receptorAtom = (x, y, z) =>
    "ATOM      1 C    LIG A   1    " +
    [x, y, z].map(value => Number(value).toFixed(3).padStart(8, " ")).join("") +
    "  1.00  0.00     0.000 C\nEND\n";
  const atom = receptorAtom(1501, 1502, 1503);

  const originalProtein = "ATOM      1  CA  ALA A   1    1501.0001502.0001503.000  1.00 20.00           C\nEND\n";
  const originalLigand = [
    "Original ligand",
    "  BioToolsKit",
    "",
    "  2  1  0  0  0  0            999 V2000",
    " 1501.0000 1502.0000 1503.0000 C   0  0  0  0  0  0  0  0  0  0  0  0",
    " 1502.5000 1502.0000 1503.0000 O   0  0  0  0  0  0  0  0  0  0  0  0",
    "  1  2  1  0",
    "M  END",
    "$" + "$" + "$" + "$",
    ""
  ].join("\n");

  const values = {
    "docking-center-x": "1501", "docking-center-y": "1502", "docking-center-z": "1503",
    "docking-size-x": "15", "docking-size-y": "15", "docking-size-z": "15"
  };
  for (const [id, value] of Object.entries(values)) await page.locator("#" + id).fill(value);

  await page.locator("#preparation-receptor-file").setInputFiles({
    name: "original_protein.pdb", mimeType: "chemical/x-pdb", buffer: Buffer.from(originalProtein)
  });
  await page.locator("#preparation-ligand-file").setInputFiles({
    name: "original_ligand.sdf", mimeType: "chemical/x-mdl-sdfile", buffer: Buffer.from(originalLigand)
  });
  await page.waitForFunction(() => {
    const viewer = window.__bt3dm?.viewers?.[0];
    return viewer && viewer.state.models.length === 2 &&
      viewer.state.models.some(model => model.format === "pdb") &&
      viewer.state.models.some(model => model.format === "sdf") &&
      viewer.state.boxes.length === 1 && viewer.state.lines.length === 12;
  });
  assert.equal(await sourceSelect.inputValue(), "auto",
    "Auto should combine the original Step 02 protein and ligand when prepared outputs are not ready.");
  assert.equal(
    await page.locator("#docking-molecular-review-status").getAttribute("data-state"),
    "success"
  );
  assert.match(await page.locator("#docking-molecular-review-status").innerText(), /Vina box shown/i,
    "the grid box should appear automatically with a complete Step 03 box.");

  const conformerSeedLabel = page.locator('label[for="preparation-ligand-seed"]');
  const meekoChargeLabel = page.locator('label[for="preparation-ligand-charge-model"]');
  for (const property of ["fontFamily", "fontSize", "fontWeight", "lineHeight"]) {
    const conformerStyle = await conformerSeedLabel.evaluate((el, key) => getComputedStyle(el)[key], property);
    const meekoStyle = await meekoChargeLabel.evaluate((el, key) => getComputedStyle(el)[key], property);
    assert.equal(conformerStyle, meekoStyle, "Conformer seed must match Meeko charge model " + property);
  }
  const conformerControlTop = await page.locator("#preparation-ligand-seed").evaluate(el => el.getBoundingClientRect().top);
  const chargeModelControlTop = await page.locator("#preparation-ligand-charge-model").evaluate(el => el.getBoundingClientRect().top);
  assert.ok(Math.abs(conformerControlTop - chargeModelControlTop) <= 1,
    "Conformer seed and Meeko charge model controls must share the same top alignment.");

  assert.equal(await sourceSelect.locator('option[value="original-receptor"]').isDisabled(), false);
  assert.equal(await sourceSelect.locator('option[value="original-ligand"]').isDisabled(), false);

  await sourceSelect.selectOption("original-ligand");
  await page.waitForFunction(() => {
    const models = window.__bt3dm?.viewers?.[0]?.state.models || [];
    return models.length === 1 && models.some(model =>
      model.format === "sdf" && model.data.includes("Original ligand")
    );
  });
  assert.equal(await page.locator("#docking-molecular-review-status").getAttribute("data-state"), "success");
  assert.match(await page.locator("#docking-molecular-viewer-note").innerText(), /not automatically aligned/i);
  await sourceSelect.selectOption("original-complex");
  await page.waitForFunction(() => {
    const viewer = window.__bt3dm?.viewers?.[0];
    return viewer && viewer.state.models.length === 2 &&
      viewer.state.models.some(model => model.format === "pdb") &&
      viewer.state.models.some(model => model.format === "sdf");
  });
  assert.match(await page.locator("#docking-molecular-viewer-note").innerText(), /does not translate, rotate or align/i);
  assert.equal(await page.locator("#docking-molecular-source option[value='reference-pdb']").isDisabled(), true);

  const referenceComplexPdb = [
    "HEADER    NATIVE PROTEIN-LIGAND COMPLEX",
    "ATOM      1  CA  ALA A   1      10.000  10.000  10.000  1.00 20.00           C",
    "ATOM      2  C   ALA A   1      11.200  10.000  10.000  1.00 20.00           C",
    "HETATM    3  C1  LIG A 401      12.000  10.500  10.000  1.00 20.00           C",
    "HETATM    4  O1  LIG A 401      13.200  10.500  10.000  1.00 20.00           O",
    "CONECT    3    4",
    "END",
    ""
  ].join("\n");
  await page.locator("#docking-molecular-reference-pdb").setInputFiles({
    name: "native_complex.pdb", mimeType: "chemical/x-pdb", buffer: Buffer.from(referenceComplexPdb)
  });
  assert.equal(await page.locator("#docking-molecular-source").inputValue(), "reference-pdb");
  assert.equal(await page.locator("#docking-molecular-source option[value='reference-pdb']").isDisabled(), false);
  assert.match(await page.locator("#docking-molecular-reference-filename").innerText(), /native_complex.pdb/);
  await page.waitForFunction(() => {
    const viewer = window.__bt3dm?.viewers?.[0];
    return viewer && viewer.state.models.some(model =>
      model.format === "pdb" && model.data.includes("HETATM") &&
      model.styleCalls.some(call => call.style.cartoon) &&
      model.styleCalls.some(call => call.style.stick) &&
      model.elementColors?.colors?.O === "#ff625f"
    );
  });
  assert.match(await page.locator("#docking-molecular-viewer-note").innerText(), /original PDB/i);
  assert.equal(
    await page.evaluate(() => window.__bt3dm.viewers[0].state.backgroundColor),
    "#070b12"
  );
  const selectorColor = await page.locator("#docking-molecular-source").evaluate(el => getComputedStyle(el).color);
  assert.equal(selectorColor, "rgb(205, 235, 191)");
  const selectorBackground = await page.locator("#docking-molecular-source").evaluate(el => getComputedStyle(el).backgroundColor);
  assert.equal(selectorBackground, "rgb(20, 61, 44)");
  const selectorBorder = await page.locator("#docking-molecular-source").evaluate(el => getComputedStyle(el).borderColor);
  assert.equal(selectorBorder, "rgb(114, 173, 88)");
  const proteinDisplayColor = await page.locator("#docking-molecular-protein-style").evaluate(el => getComputedStyle(el).color);
  assert.equal(proteinDisplayColor, "rgb(205, 235, 191)");
  const originalPdbBackground = await page.locator(".docking-molecular-reference-row .docking-file-control").evaluate(el => getComputedStyle(el).backgroundColor);
  assert.equal(originalPdbBackground, "rgb(18, 59, 43)");
  const originalPdbTitleSize = await page.locator(".docking-molecular-reference-field").evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  const referenceTag = page.locator(".docking-molecular-reference-tag");
  const referenceTagSize = await referenceTag.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(originalPdbTitleSize >= 11 && referenceTagSize < originalPdbTitleSize,
    "Original complex heading should be comfortably readable, with a smaller visualization-only tag.");
  assert.equal(await referenceTag.evaluate(el => getComputedStyle(el).display), "inline-flex");
  const clearReferenceHeight = await page.locator("#docking-molecular-reference-clear").evaluate(el => el.getBoundingClientRect().height);
  const referenceControlHeight = await page.locator(".docking-molecular-reference-row .docking-file-control").evaluate(el => el.getBoundingClientRect().height);
  assert.ok(Math.abs(clearReferenceHeight - referenceControlHeight) <= 5, "Clear reference should align with the file control");
  const toggleFontSize = await viewerToggle.evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(toggleFontSize <= 10, "the Open 3D structure viewer button should remain compact");

  const ligandFocus = await page.evaluate(() => {
    const selection = window.__bt3dm.viewers[0].state.zoomSelections.at(-1);
    const ligandPart = selection?.or?.find(part => part.model === 0 && Array.isArray(part.and));
    const pocketPart = selection?.or?.find(part => typeof part.predicate === "function");
    return {
      ligandModelSelected: Boolean(ligandPart),
      pocketModelSelected: pocketPart?.model ?? null,
      nearbyProteinIncluded: pocketPart?.predicate({ resn: "ALA", x: 10, y: 10, z: 10 }) ?? false,
      distantProteinExcluded: pocketPart ? !pocketPart.predicate({ resn: "ALA", x: 100, y: 100, z: 100 }) : false
    };
  });
  assert.deepEqual(ligandFocus, {
    ligandModelSelected: true,
    pocketModelSelected: 0,
    nearbyProteinIncluded: true,
    distantProteinExcluded: true
  }, "initial framing should focus the ligand and nearby protein, not the full structure or Vina box");

  await page.locator("#docking-molecular-fit").click();
  const fitUsesLigandFocus = await page.evaluate(() => {
    const selection = window.__bt3dm.viewers[0].state.zoomSelections.at(-1);
    return Boolean(selection?.or?.some(part => Array.isArray(part.and)) &&
      selection?.or?.some(part => typeof part.predicate === "function"));
  });
  assert.equal(fitUsesLigandFocus, true, "Fit should return to the ligand-centred pocket view");

  await page.locator("#docking-molecular-zoom-in").click();
  await page.locator("#docking-molecular-rotate-right").click();
  assert.ok(await page.evaluate(() => window.__bt3dm.viewers[0].state.zooms > 0));
  assert.ok(await page.evaluate(() => window.__bt3dm.viewers[0].state.rotations > 0));
  const proteinSelectorColor = await page.locator("#docking-molecular-protein-style").evaluate(el => getComputedStyle(el).color);
  assert.equal(proteinSelectorColor, "rgb(205, 235, 191)");
  const postControlBorder = await page.locator("#docking-molecular-source").evaluate(el => getComputedStyle(el).borderColor);
  assert.equal(postControlBorder, "rgb(114, 173, 88)");
  await page.locator("#docking-molecular-reference-clear").click();
  assert.equal(await page.locator("#docking-molecular-source").inputValue(), "auto");
  assert.equal(await page.locator("#docking-molecular-source option[value='reference-pdb']").isDisabled(), true);
  assert.equal(await page.locator("#docking-molecular-reference-pdb").inputValue(), "");
  assert.equal(dockingPostCount, 0, "the reference PDB must remain viewer-only");

  await page.locator("#docking-receptor-file").setInputFiles({
    name: "receptor.pdbqt", mimeType: "text/plain", buffer: Buffer.from(atom)
  });
  await page.locator("#docking-ligand-file").setInputFiles({
    name: "ligand.pdbqt", mimeType: "text/plain", buffer: Buffer.from(atom)
  });

  await sourceSelect.selectOption("docking-complex");
  await page.waitForFunction(() => {
    const viewer = window.__bt3dm?.viewers?.[0];
    return viewer && viewer.state.models.length === 2 &&
      viewer.state.models.every(model => model.format === "pdbqt") &&
      viewer.state.boxes.length === 1 && viewer.state.lines.length === 12;
  });
  assert.equal(await page.locator("#docking-molecular-review-status").getAttribute("data-state"), "success");
  assert.equal(
    await page.evaluate(() => window.__bt3dm.viewers[0].state.boxes[0].center.x),
    1501
  );
  await page.locator("#docking-center-x").fill("1503");
  await page.waitForFunction(() => window.__bt3dm.viewers[0].state.boxes[0]?.center.x === 1503);
  await page.locator("#docking-center-x").fill("1501");
  await page.waitForFunction(() => window.__bt3dm.viewers[0].state.boxes[0]?.center.x === 1501);
  assert.equal(
    await page.evaluate(() => window.__bt3dm.viewers[0].state.boxes[0].color),
    "#ffd166"
  );
  await page.locator("#docking-molecular-show-box").uncheck();
  await page.waitForFunction(() => window.__bt3dm.viewers[0].state.boxes.length === 0);
  await page.locator("#docking-molecular-show-box").check();
  await page.waitForFunction(() => window.__bt3dm.viewers[0].state.boxes.length === 1);
  const rendersBeforeClose = await page.evaluate(() => window.__bt3dm.viewers[0].state.renders);
  await viewerToggle.click();
  assert.equal(await viewerPanel.isHidden(), true);
  assert.equal(await viewerToggle.getAttribute("aria-expanded"), "false");
  await page.locator("#docking-center-x").fill("1502");
  await page.waitForTimeout(220);
  assert.equal(
    await page.evaluate(() => window.__bt3dm.viewers[0].state.renders),
    rendersBeforeClose,
    "a collapsed viewer must not keep rendering when box values change"
  );
  await viewerToggle.click();
  assert.equal(await viewerPanel.isVisible(), true);
  await page.waitForFunction(previousRenderCount =>
    window.__bt3dm.viewers[0].state.renders > previousRenderCount &&
    window.__bt3dm.viewers[0].state.boxes.length === 1,
    rendersBeforeClose
  );
  await page.locator("#docking-center-x").fill("1501");
  await page.waitForFunction(() => window.__bt3dm.viewers[0].state.boxes[0]?.center.x === 1501);
  assert.ok(
    await page.evaluate(() => window.__bt3dm.viewers[0].state.viewRestores > 0),
    "refreshing the Vina box overlay should preserve the user's current camera angle and zoom"
  );

  // A box edit after confirmation must invalidate the prior confirmation.
  await confirm.check();
  assert.equal(
    await confirm.evaluate(el => getComputedStyle(el.closest(".docking-box-confirmation")).color),
    "rgb(112, 183, 255)"
  );
  await page.locator("#docking-center-x").fill("1501.5");
  assert.equal(await confirm.isChecked(), false, "editing box coordinates clears confirmation");
  assert.equal(
    await confirm.evaluate(el => getComputedStyle(el.closest(".docking-box-confirmation")).color),
    "rgb(239, 116, 116)",
    "editing box coordinates returns the review instruction to red"
  );

  // A search box placed away from the selected receptor must be rejected.
  await confirm.check();
  await page.locator("#docking-center-x").fill("1600");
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
  console.log("Passed: homepage availability, blank initial box, red/blue review confirmation state, compact Step 03 viewer toggle, original SDF and PDB ligand rendering, green selector/file-control styling, aligned reference clear control, ligand-centred pocket zoom and Fit, interactive viewer controls, docking PDBQT pair rendering, gold Vina search-box overlay, camera preservation, receptor-coordinate overlap, box dimensions, confirmation reset, and local job submission.");
  await context.close();
} catch (error) {
  console.error("Dock browser regression check failed:", error);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  if (site.listening) await close(site);
}
