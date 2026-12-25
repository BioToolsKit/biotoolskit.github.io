# BioToolsKit Website

Official website for **BioToolsKit — Open Bioinformatics Toolkit**.

## Local preview

Open `index.html` in a browser or serve this folder with any static HTTP server.


## Local Runner connection (preview)

The website includes an experimental, user-initiated connection dialog for the
[BioToolsKit Local Runner](https://github.com/BioToolsKit/local-runner). The
dialog is designed for the connectivity-only API introduced in
[local-runner PR #1](https://github.com/BioToolsKit/local-runner/pull/1).
Do not deploy this website change before that runner API change is merged and
available in the installed runner release.

1. Install BioToolsKit Local Runner and its chemistry dependencies on the
   researcher's computer.
2. Start the local service from the activated runner environment with
   `biotoolskit-runner serve`.
3. Copy the exact `http://127.0.0.1:<port>` URL and one-time pairing code
   printed in the terminal into the website dialog.
4. Select **Connect and pair**. The browser may request permission for the
   website to access a loopback/local network service; allow it to continue.
5. Use **Verify saved connection** to check the session again in the same
   browser tab. Restarting the runner invalidates its in-memory token and
   requires a fresh pairing code.

The website makes no localhost request on page load. The first local request is
started only by the visitor's explicit connection action. The session token is
kept in tab-scoped `sessionStorage`, never placed in a URL, and the pairing
code is not retained after successful pairing.

**Current limitation:** this preview checks runner health, pairs the browser,
and reads capability metadata only. It does not upload files, prepare
molecules, submit docking jobs, or run other scientific workflows. Those
operations must wait for the isolated job lifecycle, validated file handling,
resource limits, cancellation, and cleanup in the runner.

## Deployment

The `Deploy BioToolsKit website` GitHub Actions workflow publishes the contents of this repository to GitHub Pages when changes are pushed to `main`.

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

## Brand

The site uses the original BioToolsKit DNA–molecule–leaf emblem and the colors documented in the organization profile repository.

Tool listings are roadmap entries. Molecular Docking is in development; other areas are planned.
