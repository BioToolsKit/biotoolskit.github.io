import { readFileSync } from "node:fs";

const source = readFileSync("assets/js/docking-page.js", "utf8");

const stylesheet = readFileSync("assets/css/styles.css", "utf8");
const welcomeBubbleAsset = readFileSync("assets/images/dock-welcome-speech-bubble.svg", "utf8");
for (const [name, pattern] of [
  ["single-select chevron inset", /background-position:\s*right 15px center/],
  ["chain-list scrollbar styling", /select\[multiple\]::-webkit-scrollbar-track/],
  ["shortened P2Rank divider", /docking-pocket-disclosure-content::before[\s\S]*?width:\s*min\(76%,\s*760px\)/]
]) {
  if (!pattern.test(stylesheet)) {
    console.error("Missing Dock UI style: " + name);
    process.exitCode = 1;
  }
}

const html = readFileSync("molecular-docking.html", "utf8");
const heroLayoutStart = html.indexOf('<div class="docking-hero-welcome-layout">');
const heroMascotStart = html.indexOf('<aside class="docking-welcome-mascot"', heroLayoutStart);
const heroLayoutEnd = html.indexOf('<div class="docking-setup-row">', heroMascotStart);
const installPanelStart = html.indexOf('<details class="docking-setup-details" id="dock-setup">', heroLayoutEnd);

if (!html.includes('assets/images/dock-mascot-kanna-720x1080.avif?v=20261231-4') ||
    !html.includes('class="docking-welcome-pointer"') ||
    !html.includes("assets/images/dock-install-arrow-user-variant.svg?v=20261231-10") ||
    !html.includes('data-welcome-message="greeting"') ||
    !html.includes('data-welcome-message="guide"') ||
    !source.includes("initializeWelcomeMascot") ||
    !source.includes("prefers-reduced-motion: reduce") ||
    !stylesheet.includes(".docking-welcome-bubble.is-visible") ||
    !stylesheet.includes("dock-welcome-speech-bubble.svg") ||
    !stylesheet.includes("left: calc(50% + 42px);") ||
    !stylesheet.includes("width: 135px;") ||
    !stylesheet.includes("top: 48px;") ||
    !stylesheet.includes("height: 81px;") ||
    !stylesheet.includes("background-size: 100% 100%;") ||
    !stylesheet.includes("right: 225px;") ||
    !stylesheet.includes("display: flex;") ||
    !stylesheet.includes("border-radius: 0;") ||
    !welcomeBubbleAsset.includes("M 31 12") ||
    !welcomeBubbleAsset.includes("L 7 93") ||
    !welcomeBubbleAsset.includes("L 67 168") ||
    !welcomeBubbleAsset.includes("L 95 141") ||
    !stylesheet.includes("@keyframes docking-word-pop") ||
    !stylesheet.includes(".docking-hero-welcome-layout") ||
    !stylesheet.includes("grid-template-columns: minmax(0, 1fr) minmax(180px, 220px)") ||
    !stylesheet.includes("width: min(100%, 144px)") ||
    !stylesheet.includes("top: -62px;") ||
    !stylesheet.includes("width: 86px;") ||
    !stylesheet.includes("height: 24px;") ||
    !stylesheet.includes("transform: rotate(-55deg);") ||
    !stylesheet.includes("transform: translate(-70px, 14px);") ||
    !stylesheet.includes("top: 38px;") ||
    !stylesheet.includes("transform: translateX(-50%) translateY(38px);") ||
    !html.includes('width="720" height="1080"') ||
    heroLayoutStart < 0 || heroMascotStart < heroLayoutStart ||
    heroLayoutEnd < heroMascotStart || installPanelStart < heroLayoutEnd) {
  console.error("The approved mascot must be small in the first-screen hero, above the installation panel, with the loop arrow tip anchored to the card.");
  process.exitCode = 1;
}


const installCode = id => {
  const openingTag = '<code id="' + id + '">';
  const start = html.indexOf(openingTag);
  if (start < 0) return "";
  const contentStart = start + openingTag.length;
  const end = html.indexOf("</code>", contentStart);
  return end < 0 ? "" : html.slice(contentStart, end);
};
const installCommandRequirements = [
  ["linux-install-command-text", "install_unix.sh"],
  ["macos-install-command-text", "install_unix.sh"],
  ["pocket-install-command-text", "setup_p2rank_windows.ps1"],
  ["pocket-install-conda-command-text", "conda info --base"]
];
for (const [id, required] of installCommandRequirements) {
  if (!installCode(id).includes(required)) {
    console.error("First-install command block #" + id + " is missing " + required + ".");
    process.exitCode = 1;
  }
}
if (!installCode("linux-install-command-text").includes("biotoolskit-dock-install.sh") ||
    !installCode("macos-install-command-text").includes("biotoolskit-dock-install.sh") ||
    !installCode("pocket-install-command-text").includes("-ProjectRoot") ||
    !installCode("pocket-install-conda-command-text").includes("conda activate biotoolskit-dock")) {
  console.error("Fresh-machine installer invocations are incomplete.");
  process.exitCode = 1;
}

if (!html.includes('class="docking-command-block docking-command-wrap"><code id="pocket-install-command-text">') ||
    !stylesheet.includes(".docking-pocket-install-note .docking-command-wrap {") ||
    !stylesheet.includes("white-space: pre-wrap;") ||
    !stylesheet.includes("overflow-x: hidden;") ||
    !stylesheet.includes("overflow-wrap: anywhere;") ||
    !stylesheet.includes(".docking-pocket-install-note .docking-command-wrap code {") ||
    !stylesheet.includes("white-space: pre-wrap;")) {
  console.error("Windows P2Rank command must wrap inside its box without a horizontal scrollbar.");
  process.exitCode = 1;
}

const pocketInstallStyleStart = stylesheet.indexOf(".docking-pocket-install-note {");
const pocketInstallStyleEnd = stylesheet.indexOf(".docking-pocket-form {", pocketInstallStyleStart);
const pocketInstallStyle = stylesheet.slice(pocketInstallStyleStart, pocketInstallStyleEnd);
if (!pocketInstallStyle.includes("gap: 16px;") ||
    !pocketInstallStyle.includes(".docking-pocket-install-note .docking-setup-actions { margin-top: 16px; }") ||
    !pocketInstallStyle.includes(".docking-pocket-install-note > .docking-serve-block + .docking-serve-block { margin-top: 0; }")) {
  console.error("P2Rank platform command cards must have a clear 16px grid gap.");
  process.exitCode = 1;
}

const identifierPattern = /\b(preparation(?:Receptor|Ligand)[A-Z]\w*)\b/g;
const declarationPattern = /\b(?:const|let|var|function)\s+(preparation(?:Receptor|Ligand)[A-Z]\w*)\b/g;
const uiIdentifiers = new Set(Array.from(source.matchAll(identifierPattern), match => match[1]));
const declaredIdentifiers = new Set(Array.from(source.matchAll(declarationPattern), match => match[1]));
const requiredStatusIds = [
  "preparation-receptor-inspect-status",
  "preparation-receptor-assess-status",
  "preparation-receptor-submit-status",
  "preparation-ligand-inspect-status",
  "preparation-ligand-enumerate-status",
  "preparation-ligand-use-state-status",
  "preparation-ligand-submit-status"
];
const missingStatusIds = requiredStatusIds.filter(id => !html.includes('id="' + id + '"'));
if (missingStatusIds.length) {
  console.error("Dock preparation action status elements are missing:");
  for (const id of missingStatusIds) console.error(" - #" + id);
  process.exitCode = 1;
}

const requiredStateIdentifiers = [
  "receptorInspection",
  "receptorRepairReady",
  "ligandInspection",
  "ligandInspectionReady",
  "ligandStateCandidates",
  "ligandChosenCandidateId",
  "ligandEnumerationSupported"
];
const declaredStateIdentifiers = new Set(
  Array.from(source.matchAll(/\b(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)\b/g), match => match[1])
);
const missingStates = requiredStateIdentifiers.filter(name => !declaredStateIdentifiers.has(name));

if (missingStates.length) {
  console.error("Undeclared Dock preparation state variables:");
  for (const name of missingStates) console.error(" - " + name);
  process.exitCode = 1;
}

if (!source.includes("ligandEnumerationSupported = Boolean(")) {
  console.error("Ligand enumeration availability must be set from backend capabilities.");
  process.exitCode = 1;
}

if (!/preparationReceptorSubmit\.disabled\s*=\s*[\s\S]{0,100}!receptorInspection[\s\S]{0,100}!receptorRepairReady/.test(source)) {
  console.error("Receptor submit button must be enabled only after inspection and repair assessment.");
  process.exitCode = 1;
}
if (!/preparationLigandSubmit\.disabled\s*=\s*[\s\S]{0,100}!ligandInspectionReady/.test(source)) {
  console.error("Ligand submit button must be gated by ligand inspection readiness.");
  process.exitCode = 1;
}

if (!/const installNumberSteppers = root =>/.test(source) ||
    !/installNumberSteppers\(preparationReceptorForm\)/.test(source) ||
    !/installNumberSteppers\(preparationLigandForm\)/.test(source) ||
    !/installNumberSteppers\(pocketForm\)/.test(source)) {
  console.error("Step 02 receptor, ligand and P2Rank numeric fields must use the shared Step 03 steppers.");
  process.exitCode = 1;
}



const requiredResetIds = [
  "preparation-receptor-reset",
  "preparation-ligand-reset",
  "pocket-reset-button"
];
const missingResetIds = requiredResetIds.filter(id => !html.includes('id="' + id + '"'));
if (missingResetIds.length) {
  console.error("Dock preparation reset controls are missing:");
  for (const id of missingResetIds) console.error(" - #" + id);
  process.exitCode = 1;
}
for (const [label, pattern] of [
  ["receptor reset handler", /preparationReceptorResetButton\.addEventListener\("click", resetReceptorPreparationInputs\)/],
  ["ligand reset handler", /preparationLigandResetButton\.addEventListener\("click", resetLigandPreparationInputs\)/],
  ["P2Rank reset handler", /pocketResetButton\.addEventListener\("click", resetPocketInputs\)/]
]) {
  if (!pattern.test(source)) {
    console.error("Missing Dock UI behavior: " + label);
    process.exitCode = 1;
  }
}
if (!/const positionPreparationProgress = role =>[\s\S]*?form\.insertAdjacentElement\("afterend", preparationProgressPanel\)/.test(source)) {
  console.error("Preparation progress must be placed directly after the active receptor/ligand form.");
  process.exitCode = 1;
}
if (!/const scrollToPreparationResults = role =>[\s\S]*?target\.scrollIntoView/.test(source)) {
  console.error("Completed preparation must navigate to its role-specific results panel.");
  process.exitCode = 1;
}
if (!/preparationReceptorSubmit\.textContent = busy \? "Preparing protein…" : "Prepare protein locally"/.test(source) ||
    !html.includes('id="preparation-receptor-submit" type="submit" disabled>Prepare protein locally')) {
  console.error("Receptor preparation button must keep one stable idle label.");
  process.exitCode = 1;
}
if (!/if \(ligandStateCandidates\.length === 1\)[\s\S]*?applyLigandStateCandidate\(ligandStateCandidates\[0\], true\)/.test(source)) {
  console.error("A single generated ligand chemical state must be selected automatically.");
  process.exitCode = 1;
}


const requiredFormatUiIds = [
  "preparation-runtime-version",
  "preparation-ligand-file-group",
  "preparation-ligand-file-button",
  "preparation-ligand-file-help"
];
const missingFormatUiIds = requiredFormatUiIds.filter(id => !html.includes('id="' + id + '"'));
if (missingFormatUiIds.length) {
  console.error("Dock runtime/ligand-format UI elements are missing:");
  for (const id of missingFormatUiIds) console.error(" - #" + id);
  process.exitCode = 1;
}
if (!/capabilities\.preparation\.ligand_file_formats/.test(source) ||
    !/supportedLigandFileFormats\.has\(option\.value\)/.test(source) ||
    !/input_format:\s*mode/.test(source)) {
  console.error("Ligand file formats must be capability-driven and preserve the selected input_format.");
  process.exitCode = 1;
}
const pagesWorkflow = readFileSync(".github/workflows/pages.yml", "utf8");
if (!/Cache-bust Dock page assets for this commit/.test(pagesWorkflow) ||
    !/ASSET_VERSION:\s*\$\{\{ github\.sha \}\}/.test(pagesWorkflow)) {
  console.error("Pages deployment must automatically cache-bust Dock CSS/JS assets on every main commit.");
  process.exitCode = 1;
}


const requiredMolecularViewerIds = [
  "docking-molecular-viewer-toggle",
  "docking-molecular-viewer-toggle-label",
  "docking-molecular-review",
  "docking-molecular-review-status",
  "docking-molecular-source",
  "docking-molecular-protein-style",
  "docking-molecular-reference-pdb",
  "docking-molecular-reference-filename",
  "docking-molecular-reference-clear",
  "docking-molecular-show-box",
  "docking-molecule-canvas",
  "docking-molecule-placeholder",
  "docking-molecular-fit",
  "docking-molecular-zoom-in",
  "docking-molecular-zoom-out",
  "docking-molecular-rotate-left",
  "docking-molecular-rotate-right",
  "docking-molecular-viewer-note"
];
const viewerTogglePosition = html.indexOf('id="docking-molecular-viewer-toggle"');
const viewerPanelPosition = html.indexOf('id="docking-molecular-review"');
const boxSizePosition = html.indexOf('id="docking-size-z"');
const boxConfirmationPosition = html.indexOf('id="docking-box-confirmation"');
if (!(boxSizePosition < viewerTogglePosition &&
      viewerTogglePosition < viewerPanelPosition &&
      viewerPanelPosition < boxConfirmationPosition)) {
  console.error("The compact interactive viewer must sit inside Step 03 below the box dimensions and above box confirmation.");
  process.exitCode = 1;
}
if (!/id="docking-molecular-review"[^>]*hidden/.test(html) ||
    !/id="docking-molecular-viewer-toggle"[^>]*aria-expanded="false"[^>]*aria-controls="docking-molecular-review"/.test(html) ||
    !/const initializeMolecularViewer = \(\) => \{\s*if \(molecularViewerReady && molecularViewer\) return;/.test(source) ||
    !/molecularViewerToggle\.addEventListener\("click"/.test(source)) {
  console.error("The molecular viewer must start collapsed and initialize only after the Step 03 toggle is clicked.");
  process.exitCode = 1;
}
if (!stylesheet.includes(".docking-molecular-viewer-toggle") ||
    !/height:\s*360px/.test(stylesheet) ||
    !stylesheet.includes(".docking-molecular-review[hidden]")) {
  console.error("The Step 03 viewer toggle or compact viewer styles are missing.");
  process.exitCode = 1;
}

const missingMolecularViewerIds = requiredMolecularViewerIds.filter(id => !html.includes('id="' + id + '"'));
if (missingMolecularViewerIds.length) {
  console.error("Interactive molecular-viewer UI elements are missing:");
  for (const id of missingMolecularViewerIds) console.error(" - #" + id);
  process.exitCode = 1;
}
for (const [label, pattern] of [
  ["3Dmol viewer initialization", /const initializeMolecularViewer =/],
  ["structure-source resolution", /const resolveMolecularViewerSources =/],
  ["live molecular viewer refresh", /const scheduleMolecularViewerRefresh =/],
  ["3Dmol model loading", /molecularViewer\.addModel\(/],
  ["Vina search-box overlay", /molecularViewer\.addBox\(/]
]) {
  if (!pattern.test(source)) {
    console.error("Missing interactive molecular-viewer behavior: " + label);
    process.exitCode = 1;
  }
}
if (!html.includes("3dmol@2.5.5/build/3Dmol-min.js")) {
  console.error("The interactive molecular viewer must load the pinned 3Dmol.js 2.5.5 release.");
  process.exitCode = 1;
}
if (!html.includes('option value="original-complex">Original protein + ligand · as supplied') ||
    !html.includes('option value="reference-pdb">Reference PDB complex · viewer only')) {
  console.error("The molecular viewer must expose selectable original-pair and reference-PDB view modes.");
  process.exitCode = 1;
}
if (!/option value="original-receptor"(?! disabled)/.test(html) ||
    !/option value="original-ligand"(?! disabled)/.test(html) ||
    !/option value="prepared-receptor"(?! disabled)/.test(html) ||
    !/option value="prepared-ligand"(?! disabled)/.test(html) ||
    !/option value="docking-complex"(?! disabled)/.test(html) ||
    !/option value="docking-receptor"(?! disabled)/.test(html) ||
    !/option value="docking-ligand"(?! disabled)/.test(html) ||
    !/option\.disabled = !isAvailable/.test(source) ||
    !/option\.dataset\.available = isAvailable \? "true" : "false"/.test(source) ||
    !/if \(molecularViewerSource\.selectedOptions\[0\]\?\.disabled\)[\s\S]*?molecularViewerSource\.value = "auto"/.test(source)) {
  console.error("All molecular viewer structure sources must remain visible, with selection enabled only when their inputs are available.");
  process.exitCode = 1;
}
if (!/if \(choice === "original-complex"\)/.test(source) ||
    !/if \(choice === "reference-pdb"\)/.test(source) ||
    !/viewer does not translate, rotate or align either file/.test(source) ||
    !/model\.setColorByElement/.test(source) ||
    !/molecularViewerColors\.background/.test(source) ||
    !/molecularViewerColors\.box/.test(source)) {
  console.error("The molecular viewer must preserve reference coordinates, colour ligand atoms by element, and use the dark viewer palette.");
  process.exitCode = 1;
}
if (!/if \(hasPreparedMolecularFile\("receptor"\) && hasPreparedMolecularFile\("ligand"\)\) return "prepared-complex"/.test(source) ||
    !/if \(originalReceptor && originalLigand\) return "original-complex"/.test(source) ||
    !/const boxShown = addMolecularSearchBox\(\)/.test(source) ||
    !/const getMolecularViewerFitZoomFactor =/.test(source) ||
    !/sizes\.some\(value => value < MIN_DOCKING_BOX_SIZE \|\| value > MAX_DOCKING_BOX_SIZE\)/.test(source)) {
  console.error("Automatic viewer mode must show a complete protein-ligand pair and draw the Vina box for every source when all six valid box values are supplied.");
  process.exitCode = 1;
}
if (!html.includes("GUIDED PREPARATION · DOCK 0.8.2") ||
    !/styles\.css\?v=dock083-bubble-compact-only-20261231/.test(html) ||
    !/docking-page\.js\?v=dock082-[a-z0-9-]+/.test(html)) {
  console.error("Dock 0.8.2 must expose its release label and cache-busted viewer assets.");
  process.exitCode = 1;
}
if (!html.includes('<label class="docking-preparation-select-label" for="preparation-ligand-seed">Conformer seed')) {
  console.error("The Conformer seed label must use the same typography class as Meeko charge model.");
  process.exitCode = 1;
}
if (!/syncDockingBoxConfirmationAppearance/.test(source) ||
    !/classList\.toggle\("is-confirmed"/.test(source) ||
    !stylesheet.includes(".docking-page-body .docking-box-confirmation") ||
    !stylesheet.includes(".docking-page-body .docking-box-confirmation.is-confirmed") ||
    !stylesheet.includes("#ef7474") ||
    !stylesheet.includes("#70b7ff") ||
    !stylesheet.includes(":has(input:checked)")) {
  console.error("The binding-site review instruction must have red unchecked and blue checked states.");
  process.exitCode = 1;
}
if (!/const getMolecularViewerFocusSelection =/.test(source) ||
    !/const fitMolecularViewerToLigand =/.test(source) ||
    !/molecularViewer\.zoomTo\(molecularViewerFocusSelection/.test(source) ||
    !/molecularViewerFocusRadiusAngstroms = 8\.5/.test(source)) {
  console.error("Molecular viewer initial framing and Fit must centre on the ligand and nearby receptor pocket.");
  process.exitCode = 1;
}
for (const [label, pattern] of [
  ["compact viewer toggle typography", /\.docking-molecular-viewer-toggle\s*\{[^}]*font-size:\s*9px\s*!important/s],
  ["larger green structure selectors", /\.docking-molecular-toolbar select\s*\{[^}]*font-size:\s*13px\s*!important/s],
  ["green original-PDB file control", /\.docking-molecular-reference-row \.docking-file-control\s*\{[^}]*background:\s*#123b2b/s],
  ["compact original-PDB label", /\.docking-molecular-reference-field\s*\{[^}]*font-size:\s*9\.5px\s*!important/s],
  ["aligned reference tag", /\.docking-molecular-reference-tag\s*\{[^}]*display:\s*inline-flex\s*!important/s]
]) {
  if (!pattern.test(stylesheet)) {
    console.error("Missing Dock 0.8.0 viewer styling: " + label);
    process.exitCode = 1;
  }
}

if (html.includes('id="docking-box-review-plot"') ||
    source.includes("renderDockingBoxProjection") ||
    stylesheet.includes(".docking-box-review")) {
  console.error("The previous static SVG docking-box preview must be removed.");
  process.exitCode = 1;
}
if (!stylesheet.includes(".docking-molecular-review") ||
    !stylesheet.includes(".docking-molecular-viewer") ||
    !stylesheet.includes(".docking-molecular-viewer-controls") ||
    !stylesheet.includes(".docking-molecular-reference-field") ||
    !stylesheet.includes("#070b12") ||
    !stylesheet.includes("#164d3b")) {
  console.error("Interactive molecular-viewer styling is missing.");
  process.exitCode = 1;
}

const requiredResultUiIds = [
  "docking-best-complex",
  "docking-best-complex-detail",
  "docking-best-complex-download"
];
const missingResultUiIds = requiredResultUiIds.filter(id => !html.includes('id="' + id + '"'));
if (missingResultUiIds.length) {
  console.error("Best-affinity PDB result UI elements are missing:");
  for (const id of missingResultUiIds) console.error(" - #" + id);
  process.exitCode = 1;
}
if (/const defaultModel\s*=|option\.selected\s*=\s*Boolean\(defaultModel/.test(source) ||
    !/placeholder\.selected\s*=\s*true/.test(source) ||
    !/preparationReceptorModel\.value\s*=\s*""/.test(source)) {
  console.error("Receptor coordinate models must remain unselected until the user chooses one.");
  process.exitCode = 1;
}
if (!/best_affinity_complex\.pdb/.test(source) ||
    !/docked_poses\.pdb/.test(source) ||
    /run\.json/.test(source)) {
  console.error("Docking downloads must expose PDB poses and best-affinity complex, but not the JSON report.");
  process.exitCode = 1;
}

const missing = Array.from(uiIdentifiers).filter(name => !declaredIdentifiers.has(name));

if (missing.length) {
  console.error("Undeclared Dock preparation UI identifiers:");
  for (const name of missing.sort()) console.error(" - " + name);
  process.exitCode = 1;
}

const bindingPattern = /\bconst\s+(preparation(?:Receptor|Ligand)[A-Z]\w*)\s*=\s*\$\(["']([^"']+)["']\)/g;
const bindings = Array.from(source.matchAll(bindingPattern));
const missingElements = bindings
  .filter(match => !html.includes('id="' + match[2] + '"') && !html.includes("id='" + match[2] + "'"))
  .map(match => ({ name: match[1], id: match[2] }));

if (missingElements.length) {
  console.error("Dock preparation bindings refer to missing HTML elements:");
  for (const item of missingElements) console.error(" - " + item.name + " -> #" + item.id);
  process.exitCode = 1;
}

if (!process.exitCode) {
  console.log("Validated " + uiIdentifiers.size + " Dock preparation identifiers, " + bindings.length + " DOM bindings, and " + requiredStateIdentifiers.length + " required state variables.");
}
