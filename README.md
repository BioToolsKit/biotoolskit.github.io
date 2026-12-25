# BioToolsKit Website

Official website for **BioToolsKit — Open Bioinformatics Toolkit**.

## Molecular Docking Studio

The website includes a Molecular Docking Studio that submits prepared receptor
and ligand PDBQT files to the user's paired BioToolsKit Local Runner on the
same computer.

### Requirements

- BioToolsKit Local Runner 0.4.2 or newer, with chemistry dependencies and
  AutoDock Vina installed.
- The runner started with `biotoolskit-runner serve` and paired with this
  website.
- Prepared receptor and ligand PDBQT files.
- A scientifically justified Vina binding-site box, with center and dimensions
  in Ångström.

Pairing codes expire after ten minutes in Local Runner 0.4.1 and later. They
remain one-time codes, with the existing five-attempt limit.

### Use the local docking interface

1. Prepare and inspect the receptor PDBQT and ligand PDBQT files. This
   website workflow does not prepare PDB/SDF/SMILES structures.
2. Start the Local Runner and use **Connect local runner** to pair this browser
   tab with the terminal URL and one-time code.
3. Open **Molecular Docking Studio**, verify the local runner, select the two
   PDBQT files, and enter a justified docking-box center and size.
4. The studio reads the local runner's CPU capability response. It displays
   the detected logical CPU count and sets the CPU-thread input maximum to the
   runner's effective limit (up to eight threads, and never above the detected
   CPU count). The runner revalidates this limit when it receives the job.
5. Configure exhaustiveness, output modes and optional Vina settings.
6. Submit the job. The interface polls the local runner for queued/running/
   completed/failed/cancelled state. A running job can be cancelled.
7. When the job reaches a terminal state, download docked poses, Vina logs,
   runner logs and the JSON report. Use **Delete local job files** after saving
   the files you need.

### Structure file inputs

The upload controls use BioToolsKit's Montserrat typography and display the
selected filenames and sizes. The browser's default file-picker button text
is replaced with a styled **Browse files** control.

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

The local runner stores each job in its own generated per-user folder. The
website sends file contents only to the paired `127.0.0.1` service. It does
not send structures to GitHub Pages or another BioToolsKit server. The API
does not accept filesystem paths, shell commands or executable paths.

### Scientific limitations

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

Open `index.html` in a browser or serve this folder with any static HTTP
server. For browser-to-runner tests, use HTTPS Pages or a localhost origin
explicitly allowed by the runner.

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
