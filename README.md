# BioToolsKit Website

Official website for **BioToolsKit — Open Bioinformatics Toolkit**.

## Molecular Docking Studio

The homepage's **Molecular Docking** card and feature banner link to a
dedicated `molecular-docking.html` page. The complete docking workflow lives
on this one page: BioToolsKit Dock connection, receptor/ligand selection, Vina
settings, job progress, results, downloads and cleanup. It uses inline
sections rather than nested modal pop-ups.

The page provides **guided local structure preparation** for PDB/mmCIF/SDF/MOL2/isolated PDB-ligand/SMILES
inputs, optional local P2Rank pocket discovery, and AutoDock Vina execution. The synchronized current BioToolsKit Dock release is **0.8.2**; the connected local runner's actual installed version is shown by the connection status.
The current receptor and ligand conversion steps are preliminary: they do not
constitute complete, fully validated scientific preparation.

### Windows setup and update commands

The setup panel near the top of the page provides a Git-free first-time installation path for Windows 10/11, plus a Git-free updater for existing Windows installations. To update an older install, close the running Dock service, open CMD in `%USERPROFILE%\\biotoolskit-dock`, then use the displayed bootstrap command to download `update_windows.bat` and its PowerShell helper into that folder. Run `call update_windows.bat`. This bootstrap step is necessary for older folders that predate the updater. The updater downloads the latest `main` source ZIP, preserves `.venv`, reinstalls the package, verifies AutoDock Vina and prints the installed version. Use the separate `biotoolskit-dock serve` block whenever you start the local service again; it prints the local pairing URL and one-time code. If the same Dock process is still running and the browser has its saved session, use **Connect / Verify runner** without reinstalling or requesting a new code.

The new `biotoolskit-dock` command is the preferred CLI. `biotoolskit-runner` remains available as a compatibility alias for existing scripts. The canonical backend repository is `BioToolsKit/biotoolskit-dock`. Existing clones continue to work through GitHub's rename redirect; new installations should use the renamed repository URL.

### Requirements

- BioToolsKit Dock 0.7.3 or newer for guided receptor preparation, SDF/MOL2/isolated PDB/SMILES ligand conversion, reviewed binding-box submission and PDB docking-complex exports; the picker enables only formats advertised by the connected backend.
- BioToolsKit Dock 0.5.2 or newer plus the optional P2Rank 2.5.1 installation
  for local PDB/mmCIF pocket prediction.
- Java 17+ and, on Windows, Git for Windows / Git Bash for P2Rank.
- The Dock service started with `biotoolskit-dock serve` and paired with this
  website.
- A scientifically reviewed binding-site box. P2Rank ranks likely pockets;
  inspect the residues and proposed box before docking.

Pairing codes expire after ten minutes. They are one-time codes, with a
five-attempt limit.

### Use the local docking page

1. Open **Molecular Docking Studio** from the Molecular Docking card or
   feature banner on the homepage.
2. Start BioToolsKit Dock. Enter the local URL and one-time pairing code
   printed in CMD, or verify the saved browser session.
3. In Step 02, run the initial protein and ligand conversions independently.
   The receptor outputs and ligand outputs appear in separate panels and have
   separate cleanup controls. **Add to Step 03** transfers the corresponding
   PDBQT into the docking form without moving the page.
4. Optionally run local P2Rank on the original PDB/mmCIF. Review its ranked
   pockets, nearby residues and suggested Vina box before applying a box.
5. In Step 03, confirm the receptor and ligand inputs and enter a reviewed
   binding-site center and box size (or apply a P2Rank suggestion). All six
   box fields must be within the supported limits, and the explicit box-review
   checkbox must be selected before a docking job can be submitted. Editing any
   box coordinate or dimension clears that confirmation.
6. The page reads the Dock service's CPU capability response, configures the
   available CPU-thread limit, and lets you choose exhaustiveness, output modes
   and other Vina settings.
7. Submit the job and review the Vina docking scores (computational estimates,
   not measured binding affinities), multi-model docked-poses PDB, top-ranked
   protein–ligand complex PDB and diagnostic logs. The structured JSON report
   remains local and is not included in the download list.
   AutoDock Vina does not expose a reliable completion percentage through this
   API, so the progress bar indicates activity rather than a fabricated
   percentage.


### Scope of the current preparation tools

Receptor conversion currently runs Meeko on an input PDB to create a rigid
receptor PDBQT and exposes Meeko metadata, report and logs. Ligand conversion
uses RDKit to add hydrogens, generate 3D coordinates when needed and optionally
minimize with MMFF94s/UFF, then runs Meeko to create a ligand PDBQT.

BioToolsKit does not yet provide dedicated validation or editing for the
completeness/correctness of atom typing, partial charges or ligand torsion
assignments. Dock 0.7.1 adds reviewed receptor model/chain/component selection,
PDBFixer/OpenMM repair assessment, selected-pH hydrogen placement and optional
ligand protomer/tautomer/stereochemistry enumeration. These are explicit,
reviewable preparation steps, not a guarantee of biological correctness.
Inspect the generated structures, metadata and logs before docking.

### Local P2Rank pocket discovery (Dock 0.5.2+)

P2Rank 2.5.1 is an optional local download (about 276 MB). It is not installed
by the normal Dock setup. Requirements are Java 17 or later and, on Windows,
Git for Windows / Git Bash. Install and verify it from CMD after updating Dock
to 0.5.2:

```cmd
biotoolskit-dock install-p2rank
biotoolskit-dock check --pocket
```

Restart `biotoolskit-dock serve` and reconnect the website after installation.
The local pocket panel accepts PDB or mmCIF (maximum 12 MiB), structure profile
(default for X-ray; AlphaFold profile for predicted models/NMR/cryo-EM), chain
selection, maximum pockets (1–25) and a default box margin (2–15 Å). When a
prepared ligand PDBQT is selected in the docking form, the pocket box margin
is derived from at least half its longest coordinate dimension (minimum 4 Å);
otherwise the user-entered default is used.

The panel shows P2Rank score, predicted pocket probability, nearby residue
identifiers and a candidate box calculated from SAS-point coordinate bounds.
It enables **Use This Box** only when all three dimensions are within the
current Vina limit of 50 Å. The probability is a pocket-prediction probability,
not a Vina affinity or experimental binding probability. Results and CSV/log
artifacts are stored and processed locally. Blind docking, overlapping
whole-protein search regions and co-crystal-ligand mapping remain future work.

### Interactive molecular structure viewer (Dock 0.8.0)

Step 03 places a compact 3D molecular viewer directly below the six binding-site
box centre and size fields. It is collapsed by default; click **Open 3D structure
viewer** to expand it while editing the X/Y/Z values. The WebGL viewer is
initialized only after opening and remains idle while collapsed.

The viewer starts centred on the ligand and nearby receptor atoms, rather than
fitting the entire protein or the Vina search-box outline. The **Fit** control
returns to this ligand-centred pocket view. The focus selection uses a local
8.5 Å neighbourhood around ligand atoms, and does not alter any structure
coordinates.

The binding-site review instruction is red while unchecked and changes to blue
after confirmation. Editing any centre or size value clears the confirmation and
returns the instruction to red.

Structure and protein-display selectors use the BioToolsKit green palette with
larger, more readable text. The viewer toggle is smaller, the original PDB
reference row uses the site's green field styling, and its reference label and
visualization-only tag are compactly aligned.

The structure selector can show the original protein, original ligand,
original protein and ligand together as supplied, a separate reference PDB/mmCIF
complex, prepared receptor/ligand outputs, or the selected Step 03 receptor
and ligand PDBQT files. The Vina box overlay can be displayed with compatible
coordinate sources.

**Original PDB reference (viewer only):** Load the original protein–ligand
complex PDB/mmCIF using the dedicated reference-file control above the canvas.
The viewer displays protein residues as a cyan cartoon and non-water
heteroatoms, including the ligand, as element-coloured sticks. This file is
read in the browser only: it is not sent to the local Dock runner and is not
used as an AutoDock Vina input.

PDBQT is the format required for Vina, but it does not encode explicit
ligand bond orders/connectivity. A molecular viewer may infer bonds from
interatomic distances, which can make a ligand look different from its native
structure. Use the original reference PDB (with connectivity records where
available), SDF or MOL2 to inspect ligand chemistry. PDB itself may also omit
bond-order information when explicit connectivity is absent.

The viewer preserves coordinates from each selected file. It does not
translate, rotate or automatically align separate receptor and ligand
structures. Confirm that a reference PDB and the Vina box/receptor use the
same coordinate frame before interpreting their relative placement.

The viewer uses a compact dark canvas, cyan protein representation,
element-coloured ligand atoms and a gold Vina box. Its selector controls use
the BioToolsKit green palette.

The pinned 3Dmol.js 2.5.5 script is downloaded by the browser from jsDelivr.
Molecular structure contents are read and rendered in the browser; they are not
sent to the CDN. Docking and structure-preparation files continue to be sent only to the
paired local BioToolsKit Dock service at 127.0.0.1.

### Structure file inputs

The upload controls use BioToolsKit's Montserrat typography and display the
selected filenames and sizes using a branded **Browse files** control.

### Random seed

The seed is optional. For example, enter `20261225` to provide a fixed Vina
random seed. Reusing the same seed with the same inputs and settings helps
make runs more reproducible. Leave it blank to let Vina choose automatically.

### Input and execution limits

- Receptor PDBQT: maximum 8 MiB.
- Ligand PDBQT: maximum 8 MiB.
- Combined input files: maximum 12 MiB.
- Docking-box center: the search box must overlap the uploaded receptor PDBQT coordinate extent on all three axes; no arbitrary absolute coordinate-origin cap is applied.
- Docking-box dimensions: each axis between 1 and 50 Å.
- CPU: between 1 and the local runner's detected effective limit (at most
  eight threads).
- Exhaustiveness: 1–32; output modes: 1–20.
- Runtime: maximum one hour per job.
- Only one queued or running docking job is accepted by a runner process.

The BioToolsKit Dock stores each job in its own generated per-user folder. The
website sends file contents only to the paired `127.0.0.1` service. It does
not send structures to GitHub Pages or another BioToolsKit server. The API
does not accept filesystem paths, shell commands or executable paths.

#

## Guided local structure preparation (Dock 0.7.1+)

The preparation workspace keeps receptor and ligand conversion jobs independent.
Each has its own output panel, downloads and cleanup control. Adding a generated
PDBQT to Step 03 fills the corresponding docking input without navigating away
from the preparation panel.

**Protein receptor (PDB only):** Meeko converts the input PDB into a rigid
receptor PDBQT and produces parameterization metadata, a preparation report
and a diagnostic log. The current workflow does not provide guided chain,
alternate-location, water, ion or cofactor editing, missing-residue repair,
mmCIF receptor conversion or a curated review of receptor atom parameters.

**Ligand (one SDF/MOL2 molecule, isolated single-residue PDB, or SMILES):** RDKit adds explicit hydrogens,
generates 3D coordinates when needed and can optionally minimize geometry with
MMFF94s or UFF. Meeko then writes the ligand PDBQT, including its baseline
AutoDock atom typing, charge and torsion-tree fields, plus metadata, report and
log files.

These are initial conversion outputs, not a claim of complete scientific
preparation. BioToolsKit does not yet provide a guided quality-control stage
to inspect and curate atom types, partial charges and torsional assignments,
or automatic pH-based protonation/tautomer selection. Review the outputs and
diagnostics before using them in a scientific docking study. The receptor and
ligand results remain separately available until their respective cleanup
controls are used.

## Scientific limitations

The center and size values are user-supplied or derived from a selected P2Rank
candidate. The form starts with blank box fields and requires explicit user
confirmation. Use a co-crystallized ligand or an independently validated
binding-pocket method to define the search box. Dock 0.7.3 checks that the box
overlaps the selected receptor's coordinate extent; each dimension remains
restricted to 1 through 50 Å. Check receptor preparation, protonation, ligand
tautomer/stereochemistry, cofactors, waters and relevant structural
assumptions before docking. Vina scores are computational estimates, not
experimental binding affinities.

The current interface prepares PDB/mmCIF receptors and SDF/MOL2/isolated PDB/SMILES ligand inputs
locally and can optionally rank pockets with P2Rank. Automated structural
repair, blind docking, pose inspection and interaction analysis remain future
milestones.

## Local preview

Open `index.html` to preview the homepage or `molecular-docking.html` to
preview the docking workspace. For browser-to-runner tests, use HTTPS Pages or
a localhost origin explicitly allowed by the runner.

## Deployment

The `Deploy BioToolsKit website` GitHub Actions workflow publishes the
contents of this repository to GitHub Pages when changes are pushed to
`main`.

In repository settings, set **Pages → Build and deployment → Source** to
**GitHub Actions**.

## Brand

The site uses the original BioToolsKit DNA–molecule–leaf emblem and the colors
documented in the organization profile repository.

Other tool listings are roadmap entries until their individual applications
are implemented and validated.


## Dock 0.7.3 browser regression checks

The website repository includes a Playwright browser check for homepage
availability wording, initial blank binding-box fields, local runner pairing,
box-bound validation, required user confirmation, and automatic clearing of
confirmation when the box changes.

Run from the website repository root with Node.js 22 or newer:

```bash
npm install --no-save playwright@1.66.1
npx playwright install chromium
node scripts/test-docking-browser.mjs
```

The test uses a mocked loopback runner. It does not execute Vina or replace the
backend's Python tests and opt-in real redocking integration test.
