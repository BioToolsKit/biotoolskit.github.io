# BioToolsKit Website

Official website for **BioToolsKit — Open Bioinformatics Toolkit**.

## Molecular Docking Studio

The homepage's **Molecular Docking** card and feature banner link to a
dedicated `molecular-docking.html` page. The complete docking workflow lives
on this one page: BioToolsKit Dock connection, receptor/ligand selection, Vina
settings, job progress, results, downloads and cleanup. It uses inline
sections rather than nested modal pop-ups.

The page provides **initial local structure conversion** for PDB/SDF/SMILES
inputs, optional local P2Rank pocket discovery, and AutoDock Vina execution.
The current receptor and ligand conversion steps are preliminary: they do not
constitute complete, fully validated scientific preparation.

### Windows setup commands

The setup panel near the top of the page provides separate first-time installation and service-start commands for Windows, Linux and macOS. Run the installation block once per computer. Use the separate `biotoolskit-dock serve` block whenever you start the local service again; it prints the local pairing URL and one-time code. If the same Dock process is still running and the browser has its saved session, use **Connect / Verify runner** without reinstalling or requesting a new code.

The new `biotoolskit-dock` command is the preferred CLI. `biotoolskit-runner` remains available as a compatibility alias for existing scripts. The GitHub repository URL remains `BioToolsKit/local-runner` so existing clones and links continue to work.

### Requirements

- BioToolsKit Dock 0.5.2 or newer for initial local receptor PDB and ligand SDF/SMILES conversion.
- BioToolsKit Dock 0.5.2 or newer plus the optional P2Rank 2.5.1 installation
  for local PDB/mmCIF pocket prediction.
- Java 17+ and, on Windows, Git for Windows / Git Bash for P2Rank.
- The Dock service started with `biotoolskit-dock serve` and paired with this
  website.
- A scientifically reviewed binding-site box. P2Rank ranks likely pockets;
  inspect the residues and proposed box before docking.

Pairing codes expire after ten minutes in Local Runner 0.4.1 and later. They
remain one-time codes, with the existing five-attempt limit.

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
5. In Step 03, confirm the receptor and ligand inputs and the binding-site
   coordinates. The file inputs can be populated from Step 02 or selected
   manually using compatible PDBQT files.
6. The page reads the Dock service's CPU capability response, configures the
   available CPU-thread limit, and lets you choose exhaustiveness, output modes
   and other Vina settings.
7. Submit the job and review the affinity results, poses, reports and logs.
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
assignments. It also does not automate pH-based protonation or tautomer
selection, missing-residue repair, or chain/water/ion/cofactor management.
Treat the generated structures as initial conversion outputs, inspect the
associated metadata and logs, and do not assume a completed PDBQT file alone
means the structure is fully prepared for a scientific docking study.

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

### Additional protein-repair tools still planned

- **PDBFixer** is planned for guided repairs of missing atoms/residues and
  selected alternate conformations.
- **Reduce** is planned as an optional protein-hydrogen placement and
  optimization step. Windows native support will be evaluated separately.

Do not install PDBFixer or Reduce manually into the current Dock environment.
A future Dock installer release will bundle and validate these tools. P2Rank is
already available separately through the optional installer described below.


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

Limitations: PDBFixer repair, mmCIF receptor preparation, explicit
chain/water/ion/cofactor editing and automatic pH-based protonation/tautomer
enumeration are not included in this release. PDB receptor preparation is
currently rigid; users should inspect Meeko's report and log before docking.
Ligand input is limited to one molecule per SDF. Local P2Rank pocket prediction
is a separate optional feature in Dock 0.5.0 and requires the P2Rank runtime.

## Structure preparation and binding-site workflow

The current live workflow supports local receptor PDB preparation, ligand
SDF/SMILES preparation, optional local P2Rank 2.5.1 pocket prediction, and
AutoDock Vina execution. Protein preparation remains rigid and does not yet
edit chains, waters, cofactors or missing loops. P2Rank ranks candidate pockets
and derives a Vina box from SAS-point bounds, with a ligand-aware margin when a
prepared ligand is selected. Users must inspect predicted residues and boxes
before docking. Co-crystal-ligand box mapping, PDBFixer/Reduce integration and
blind docking with overlapping search regions remain future milestones.

## Scientific limitations

The center and size values are user-supplied. Defaults shown in the form are
placeholders, not recommended coordinates for an arbitrary receptor. Use a
co-crystallized ligand or an independently validated binding-pocket method
to define the search box. Check receptor preparation, protonation, ligand
tautomer/stereochemistry, cofactors, waters and relevant structural
assumptions before docking. Vina scores are computational estimates, not
experimental binding affinities.

The current interface prepares PDB receptor and SDF/SMILES ligand inputs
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
