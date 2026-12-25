# BioToolsKit Website

Official website for **BioToolsKit — Open Bioinformatics Toolkit**.

## Molecular Docking Studio

The homepage's **Molecular Docking** card and feature banner link to a
dedicated `molecular-docking.html` page. The complete docking workflow lives
on this one page: BioToolsKit Dock connection, receptor/ligand selection, Vina
settings, job progress, results, downloads and cleanup. It uses inline
sections rather than nested modal pop-ups.

The page submits prepared receptor and ligand PDBQT files to the user's
paired BioToolsKit Dock on the same computer.

### Windows setup commands

The setup panel near the top of the page provides separate first-time installation and service-start commands for Windows, Linux and macOS. Run the installation block once per computer. Use the separate `biotoolskit-dock serve` block whenever you start the local service again; it prints the local pairing URL and one-time code. If the same Dock process is still running and the browser has its saved session, use **Connect / Verify runner** without reinstalling or requesting a new code.

The new `biotoolskit-dock` command is the preferred CLI. `biotoolskit-runner` remains available as a compatibility alias for existing scripts. The GitHub repository URL remains `BioToolsKit/local-runner` so existing clones and links continue to work.

### Requirements

- BioToolsKit Dock 0.4.4 or newer for local PDB/SDF/SMILES preparation.
- BioToolsKit Dock 0.5.0 or newer plus the optional P2Rank 2.5.1 installation
  for local binding-pocket prediction.
- Java 17+ and, on Windows, Git for Windows / Git Bash for P2Rank.
- The Dock service started with `biotoolskit-dock serve` and paired with this
  website.
- A scientifically reviewed binding-site box. P2Rank can propose candidate
  pockets, but the predicted residues and box must be inspected before docking.

Pairing codes expire after ten minutes in Local Runner 0.4.1 and later. They
remain one-time codes, with the existing five-attempt limit.

### Use the local docking page

1. Open **Molecular Docking Studio** from the Molecular Docking card or
   feature banner on the homepage.
2. Start the Local Runner. On the same page, enter the exact local URL and
   one-time pairing code printed in CMD. The inline **Connect / Verify runner**
   control reuses a valid saved browser session when possible.
3. Use **Prepare structures** to convert one original receptor PDB to rigid
   PDBQT and one ligand SDF molecule or SMILES string to ligand PDBQT. Review
   the generated reports and logs.
4. Optionally install P2Rank 2.5.1 and run local pocket prediction from the
   original PDB/mmCIF. Choose the correct structure profile, review the ranked
   pockets and nearby residues, and use a suitable suggested box. A prepared
   ligand selected in the docking form can provide a ligand-aware box margin.
5. Select the prepared receptor and ligand PDBQT files and inspect the
   resulting center and box dimensions before running Vina.
5. The page reads the Dock service's CPU capability response. It displays
   the detected logical CPU count and sets the CPU-thread maximum to the
   runner's effective limit (up to eight threads, and never above the detected
   CPU count). The runner revalidates this limit on job submission.
6. Configure exhaustiveness, output modes and optional Vina settings.
7. Submit the job. The page polls the BioToolsKit Dock for queued/running/
   completed/failed/cancelled state. During execution, an animated activity
   bar and elapsed-time counter are shown; the elapsed clock uses the runner's
   reported start time and resumes if the page is refreshed in the same tab.
   AutoDock Vina does not expose a reliable completion percentage through this
   Dock API, so the animated bar indicates activity rather than a fabricated
   percentage. A running job can be cancelled.
8. When the job reaches a terminal state, download docked poses, Vina logs,
   runner logs and the JSON report. Use **Delete local job files** after
   saving the files you need.


### Local P2Rank pocket discovery (Dock 0.5.0+)

P2Rank 2.5.1 is an optional local download (about 276 MB). It is not installed
by the normal Dock setup. Requirements are Java 17 or later and, on Windows,
Git for Windows / Git Bash. Install and verify it from CMD after updating Dock
to 0.5.0:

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
- Docking-box center: each coordinate between -1000 and 1000 Å.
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

### Next structure-preparation toolchain

The preparation roadmap identifies the additional tools planned for the next
Dock milestone:

- **PDBFixer** (conda-forge) for selected repairs such as missing heavy atoms,
  alternate locations and chains/heterogens.
- **Reduce** (Bioconda) as an optional hydrogen placement/optimization tool;
  Windows native use is not part of the current plan (use WSL if needed).
- **P2Rank** standalone release, requiring Java 17 or later, for local pocket
  prediction; Windows users should launch it from Git Bash.

RDKit, Meeko, SciPy, Gemmi and Vina are already included in the current Dock
installation. Do not install the extra tools into a separate base environment
yet: the upcoming Dock installer update will put them into the correct
environment and expose version checks to the local API.


## Local structure preparation in Molecular Docking Studio

The website preparation panel is available when paired with **BioToolsKit Dock
0.4.4 or newer**. Processing runs locally through the paired loopback API;
the website does not send structures to a remote preparation service.

Supported operations in 0.4.4:

- Receptor: upload one PDB file (maximum 8 MiB) and prepare a rigid-receptor
  PDBQT with Meeko. Parser mode can be automatic (RDKit, then Meeko's bundled
  ProDy parser), RDKit only, or bundled ProDy only.
- Ligand: upload one SDF molecule (maximum 8 MiB) or enter a SMILES string.
  RDKit adds explicit hydrogens, generates 3D coordinates when absent, and
  optionally optimizes the geometry with MMFF94s or UFF. Meeko then generates
  ligand PDBQT and torsional-tree parameters. The conformer seed is exposed
  for reproducibility.

Each preparation creates a separate local folder beneath the BioToolsKit
preparations data directory. The API returns queued/running/completed/failed
status, report/log files and generated structures. Prepared PDBQT files can
be loaded directly into the existing docking form. Completed preparation
folders can be deleted from the page.

Limitations: PDBFixer repair, mmCIF input, explicit chain/water/ion/cofactor
editing, automatic pH-based protonation/tautomer enumeration, P2Rank pocket
prediction and blind-docking box generation are not included in this release.
PDB receptor preparation is currently rigid; users should inspect Meeko's
report and log before docking. Ligand input is limited to one molecule per SDF.

## Structure preparation and binding-site workflow

The Molecular Docking Studio page now describes the planned preparation pipeline:
protein structure cleanup, ligand preparation, binding-site identification
(co-crystal ligand, P2Rank pocket prediction, or whole-protein blind docking),
and the currently available PDBQT-to-Vina workflow. The preparation and
pocket-detection cards are marked **In development**; they are not executable
controls yet. The live docking form continues to require prepared receptor and
ligand PDBQT files.

The intended local preparation design uses Meeko for receptor PDBQT generation
from PDB/mmCIF input, Reduce2 for hydrogen placement/optimization, and RDKit
plus Meeko for ligand validation, 3D generation, protonation/tautomer review,
charges and torsional parameterization. For binding-site discovery, P2Rank
will run locally and its pocket predictions will be converted to a Vina box
using pocket extent and a ligand-aware margin. Users will also be able to use
a co-crystallized ligand or select blind docking. Large blind searches should
be partitioned into overlapping regions rather than silently using an
unreasonably large search box.

## Scientific limitations

The center and size values are user-supplied. Defaults shown in the form are
placeholders, not recommended coordinates for an arbitrary receptor. Use a
co-crystallized ligand or an independently validated binding-pocket method
to define the search box. Check receptor preparation, protonation, ligand
tautomer/stereochemistry, cofactors, waters and relevant structural
assumptions before docking. Vina scores are computational estimates, not
experimental binding affinities.

This interface accepts prepared PDBQT inputs only. Integrated PDB/SDF/SMILES
preparation, automatic pocket detection, pose inspection and interaction
analysis are future milestones.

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
