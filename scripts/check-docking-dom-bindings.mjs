import { readFileSync } from "node:fs";

const source = readFileSync("assets/js/docking-page.js", "utf8");

const stylesheet = readFileSync("assets/css/styles.css", "utf8");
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

if (!/const defaultModel = models\.find\(model => Number\(model\.model_number\) === 1\) \|\| models\[0\] \|\| null/.test(source) ||
    !/preparationReceptorModel\.value = String\(defaultModel\.model_number\)/.test(source)) {
  console.error("Receptor inspection must consistently default to Model 1 (or the first available model).");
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
