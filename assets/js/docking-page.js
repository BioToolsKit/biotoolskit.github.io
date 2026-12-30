(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const SESSION_KEY = "biotoolskit.local-runner.session.v1";
  const JOB_KEY = SESSION_KEY + ".active-job.v1";
  const PREPARATION_KEY = SESSION_KEY + ".preparations.v2";
  const POCKET_KEY = SESSION_KEY + ".active-pocket-prediction.v1";
  const FILE_LIMIT = 8 * 1024 * 1024;
  const TOTAL_FILE_LIMIT = 12 * 1024 * 1024;
  const ALLOWED_FILES = new Set([
    "docked_poses.pdb",
    "docked_poses.pdbqt",
    "best_affinity_complex.pdb",
    "vina.log",
    "runner.log"
  ]);

  const connectionStatus = $("runner-connection-status");
  const connectionIcon = $("runner-connection-icon");
  const connectionTitle = $("runner-connection-title");
  const connectionDetail = $("runner-connection-detail");
  const connectionVersion = $("runner-connection-version");
  const runnerUrlInput = $("runner-url");
  const runnerCodeInput = $("runner-pairing-code");
  const runnerConnectButton = $("runner-connect-button");
  const runnerClearButton = $("runner-clear-button");
  const runnerFeedback = $("runner-feedback");

  const dockingForm = $("docking-form");
  const dockingFormFields = $("docking-form-fields");
  const dockingSubmitButton = $("docking-submit-button");
  const dockingFeedback = $("docking-feedback");
  const dockingResults = $("docking-results");
  const dockingJobTitle = $("docking-job-title");
  const dockingJobDetail = $("docking-job-detail");
  const dockingJobState = $("docking-job-state");
  const dockingProgressPanel = $("docking-progress-panel");
  const dockingProgressLabel = $("docking-progress-label");
  const dockingProgressNote = $("docking-progress-note");
  const dockingProgressElapsed = $("docking-progress-elapsed");
  const dockingProgressTrack = $("docking-progress-track");
  const dockingProgressFill = $("docking-progress-fill");
  const dockingCancelButton = $("docking-cancel-button");
  const dockingCleanupButton = $("docking-cleanup-button");
  const dockingAffinityResults = $("docking-affinity-results");
  const dockingAffinityBody = $("docking-affinity-body");
  const dockingDownloads = $("docking-downloads");
  const dockingDownloadList = $("docking-download-list");
  const dockingBestComplex = $("docking-best-complex");
  const dockingBestComplexDetail = $("docking-best-complex-detail");
  const dockingBestComplexDownload = $("docking-best-complex-download");
  const dockingBoxConfirmation = $("docking-box-confirmation");
  const dockingBoxConfirmationLabel = dockingBoxConfirmation.closest(".docking-box-confirmation");
  const molecularViewerPanel = $("docking-molecular-review");
  const molecularViewerToggle = $("docking-molecular-viewer-toggle");
  const molecularViewerToggleLabel = $("docking-molecular-viewer-toggle-label");
  const molecularViewerCanvas = $("docking-molecule-canvas");
  const molecularViewerPlaceholder = $("docking-molecule-placeholder");
  const molecularViewerStatus = $("docking-molecular-review-status");
  const molecularViewerSource = $("docking-molecular-source");
  const molecularViewerProteinStyle = $("docking-molecular-protein-style");
  const molecularViewerShowBox = $("docking-molecular-show-box");
  const molecularViewerFit = $("docking-molecular-fit");
  const molecularViewerZoomIn = $("docking-molecular-zoom-in");
  const molecularViewerZoomOut = $("docking-molecular-zoom-out");
  const molecularViewerRotateLeft = $("docking-molecular-rotate-left");
  const molecularViewerRotateRight = $("docking-molecular-rotate-right");
  const molecularViewerNote = $("docking-molecular-viewer-note");
  const molecularViewerReferencePdb = $("docking-molecular-reference-pdb");
  const molecularViewerReferenceFilename = $("docking-molecular-reference-filename");
  const molecularViewerReferenceClear = $("docking-molecular-reference-clear");
  const dockingBoxFieldIds = [
    "docking-center-x", "docking-center-y", "docking-center-z",
    "docking-size-x", "docking-size-y", "docking-size-z"
  ];
  const MIN_DOCKING_BOX_SIZE = 1;
  const MAX_DOCKING_BOX_SIZE = 50;

  const preparationRuntimeVersion = $("preparation-runtime-version");
  const preparationReceptorForm = $("preparation-receptor-form");
  const preparationReceptorResetButton = $("preparation-receptor-reset");
  const preparationReceptorFields = $("preparation-receptor-fields");
  const preparationReceptorFile = $("preparation-receptor-file");
  const preparationReceptorParser = $("preparation-receptor-parser");
  const preparationReceptorSubmit = $("preparation-receptor-submit");
  const preparationReceptorFilename = $("preparation-receptor-filename");
  const preparationReceptorInspect = $("preparation-receptor-inspect");
  const preparationReceptorInspectStatus = $("preparation-receptor-inspect-status");
  const preparationReceptorAssessStatus = $("preparation-receptor-assess-status");
  const preparationReceptorSubmitStatus = $("preparation-receptor-submit-status");
  const preparationReceptorInspection = $("preparation-receptor-inspection");
  const preparationReceptorSummary = $("preparation-receptor-summary");
  const preparationReceptorModel = $("preparation-receptor-model");
  const preparationReceptorChains = $("preparation-receptor-chains");
  const preparationReceptorAltloc = $("preparation-receptor-altloc");
  const preparationReceptorKeepWaters = $("preparation-receptor-keep-waters");
  const preparationReceptorKeepIons = $("preparation-receptor-keep-ions");
  const preparationReceptorKeepCompounds = $("preparation-receptor-keep-compounds");
  const preparationReceptorCompounds = $("preparation-receptor-compounds");
  const preparationReceptorAddAtoms = $("preparation-receptor-add-atoms");
  const preparationReceptorAddLoops = $("preparation-receptor-add-loops");
  const preparationReceptorReplaceNonstandard = $("preparation-receptor-replace-nonstandard");
  const preparationReceptorAddHydrogens = $("preparation-receptor-add-hydrogens");
  const preparationReceptorPH = $("preparation-receptor-ph");
  const preparationReceptorTemplates = $("preparation-receptor-templates");
  const preparationReceptorAssessRepair = $("preparation-receptor-assess-repair");
  const preparationReceptorRepairPreview = $("preparation-receptor-repair-preview");
  const preparationReceptorRepairDetails = $("preparation-receptor-repair-details");
  const preparationLigandForm = $("preparation-ligand-form");
  const preparationLigandResetButton = $("preparation-ligand-reset");
  const preparationLigandFields = $("preparation-ligand-fields");
  const preparationLigandMode = $("preparation-ligand-mode");
  const preparationLigandFileGroup = $("preparation-ligand-file-group");
  const preparationLigandFileButton = $("preparation-ligand-file-button");
  const preparationLigandFileHelp = $("preparation-ligand-file-help");
  const preparationLigandSmilesGroup = $("preparation-ligand-smiles-group");
  const preparationLigandFile = $("preparation-ligand-file");
  const preparationLigandFilename = $("preparation-ligand-filename");
  const preparationLigandSmiles = $("preparation-ligand-smiles");
  const preparationLigandName = $("preparation-ligand-name");
  const preparationLigandInspect = $("preparation-ligand-inspect");
  const preparationLigandInspectStatus = $("preparation-ligand-inspect-status");
  const preparationLigandEnumerateStatus = $("preparation-ligand-enumerate-status");
  const preparationLigandUseStateStatus = $("preparation-ligand-use-state-status");
  const preparationLigandSubmitStatus = $("preparation-ligand-submit-status");
  const preparationLigandInspection = $("preparation-ligand-inspection");
  const preparationLigandSummary = $("preparation-ligand-summary");
  const preparationLigandEnumerate = $("preparation-ligand-enumerate");
  const preparationLigandEnumerationStatus = $("preparation-ligand-enumeration-status");
  const preparationLigandStateCandidates = $("preparation-ligand-state-candidates");
  const preparationLigandStateOptions = $("preparation-ligand-state-options");
  const preparationLigandUseState = $("preparation-ligand-use-state");
  const preparationLigandPHLow = $("preparation-ligand-ph-low");
  const preparationLigandPHHigh = $("preparation-ligand-ph-high");
  const preparationLigandChargeModel = $("preparation-ligand-charge-model");
  const preparationLigandSeed = $("preparation-ligand-seed");
  const preparationLigandOptimize = $("preparation-ligand-optimize");
  const preparationLigandSubmit = $("preparation-ligand-submit");
  const preparationProgressPanel = $("preparation-progress-panel");
  const preparationProgressTitle = $("preparation-progress-title");
  const preparationProgressDetail = $("preparation-progress-detail");
  const preparationProgressElapsed = $("preparation-progress-elapsed");
  const preparationProgressTrack = $("preparation-progress-track");
  const preparationProgressFill = $("preparation-progress-fill");
  const preparationReceptorResultsPanel = $("preparation-receptor-results");
  const preparationReceptorDownloadList = $("preparation-receptor-download-list");
  const preparationReceptorCleanupButton = $("preparation-receptor-cleanup-button");
  const preparationReceptorTransferStatus = $("preparation-receptor-transfer-status");
  const preparationLigandResultsPanel = $("preparation-ligand-results");
  const preparationLigandDownloadList = $("preparation-ligand-download-list");
  const preparationLigandCleanupButton = $("preparation-ligand-cleanup-button");
  const preparationLigandTransferStatus = $("preparation-ligand-transfer-status");
  const preparationFeedback = $("preparation-feedback");

  const pocketInstallInstructions = $("pocket-install-instructions");
  const pocketProteinFile = $("pocket-protein-file");
  const pocketProteinFilename = $("pocket-protein-filename");
  const pocketUsePreparationProtein = $("pocket-use-preparation-protein");
  const pocketProfile = $("pocket-profile");
  const pocketChains = $("pocket-chains");
  const pocketMaxPockets = $("pocket-max-pockets");
  const pocketMargin = $("pocket-margin");
  const pocketUseDockingLigand = $("pocket-use-docking-ligand");
  const pocketLigandNote = $("pocket-ligand-note");
  const pocketForm = $("pocket-prediction-form");
  const pocketResetButton = $("pocket-reset-button");
  const pocketFields = $("pocket-prediction-fields");
  const pocketSubmitButton = $("pocket-submit-button");
  const pocketFeedback = $("pocket-feedback");
  const pocketProgressPanel = $("pocket-progress-panel");
  const pocketProgressTitle = $("pocket-progress-title");
  const pocketProgressDetail = $("pocket-progress-detail");
  const pocketProgressElapsed = $("pocket-progress-elapsed");
  const pocketProgressTrack = $("pocket-progress-track");
  const pocketProgressFill = $("pocket-progress-fill");
  const pocketResultsPanel = $("pocket-results-panel");
  const pocketResultsTitle = $("pocket-results-title");
  const pocketResultsList = $("pocket-results-list");
  const pocketDownloadList = $("pocket-download-list");
  const pocketCleanupButton = $("pocket-cleanup-button");

  let runnerSession = null;
  let runnerBusy = false;
  let dockingBusy = false;
  let activeJobId = null;
  let pollTimer = null;
  let pollBusy = false;
  let progressClockTimer = null;
  let progressStartedAtMs = null;
  let progressStartedAtKey = null;
  let downloadUrls = [];
  let preparationSupported = false;
  let preparationBusy = false;
  let dockingJobInProgress = false;
  let activePreparationId = null;
  let activePreparationRole = null;
  let preparationRecords = { receptor: null, ligand: null };
  let preparationPollTimer = null;
  let preparationPollBusy = false;
  let preparationClockTimer = null;
  let preparationStartedAtMs = null;
  let preparationDownloadUrls = { receptor: [], ligand: [] };
  let receptorInspection = null;
  let receptorRepairReady = false;
  let ligandInspection = null;
  let ligandInspectionReady = false;
  let ligandStateCandidates = [];
  let ligandChosenCandidateId = null;
  let ligandEnumerationSupported = false;
  let supportedLigandFileFormats = new Set(["sdf"]);
  let pocketSupported = false;
  let pocketBusy = false;
  let pocketJobInProgress = false;
  let activePocketPredictionId = null;
  let pocketPollTimer = null;
  let pocketPollBusy = false;
  let pocketClockTimer = null;
  let pocketStartedAtMs = null;
  let pocketDownloadUrls = [];
  let dockingReceptorGeometry = null;
  let dockingReceptorGeometryFile = null;
  let dockingReceptorGeometryPromise = null;
  let molecularViewer = null;
  let molecularViewerReady = false;
  let molecularViewerRefreshTimer = null;
  let molecularViewerRequestId = 0;
  let molecularViewerLastChoice = null;
  let molecularViewerLastSourceKeys = [];
  let molecularViewerFocusSelection = null;
  const molecularFileTextCache = new WeakMap();
  const preparedMolecularTextCache = new Map();
  const molecularProteinResidues = [
    "ALA","ARG","ASN","ASP","CYS","GLU","GLN","GLY","HIS","ILE",
    "LEU","LYS","MET","PHE","PRO","SER","THR","TRP","TYR","VAL",
    "ASX","GLX","SEC","PYL","MSE",
    "A","C","G","U","DA","DC","DG","DT","DU","ADE","CYT","GUA","THY","URA"
  ];
  const molecularWaterResidues = ["HOH","WAT","H2O","DOD"];
  const molecularLigandElementColors = {
    C: "#f4a340", N: "#4d9dff", O: "#ff625f", S: "#ffd34f",
    P: "#ff9948", F: "#69d391", CL: "#69d391", Cl: "#69d391",
    BR: "#b48cff", Br: "#b48cff", I: "#b48cff", H: "#dbe3ee"
  };
  const molecularViewerColors = {
    background: "#070b12",
    protein: "#63c4ec",
    ligandCarbon: "#f4a340",
    box: "#ffd166"
  };

  const setRunnerFeedback = (message, type = "") => {
    runnerFeedback.textContent = message;
    runnerFeedback.classList.remove("is-error", "is-success");
    if (type) runnerFeedback.classList.add(type === "error" ? "is-error" : "is-success");
  };

  const setDockingFeedback = (message, type = "") => {
    dockingFeedback.textContent = message;
    dockingFeedback.classList.remove("is-error", "is-success");
    if (type) dockingFeedback.classList.add(type === "error" ? "is-error" : "is-success");
  };

  const setConnectionState = (state, title, detail, version = "") => {
    connectionStatus.dataset.state = state;
    connectionIcon.textContent = state === "connected" ? "✓" : state === "checking" ? "…" : "!";
    connectionTitle.textContent = title;
    connectionDetail.textContent = detail;
    connectionVersion.textContent = version;
  };

  const normaliseRunnerOrigin = value => {
    let parsed;
    try {
      parsed = new URL(value.trim());
    } catch {
      throw new Error("Enter the complete local URL printed in CMD, for example http://127.0.0.1:54321.");
    }
    if (
      parsed.protocol !== "http:" ||
      parsed.hostname !== "127.0.0.1" ||
      !parsed.port ||
      parsed.username ||
      parsed.password ||
      parsed.pathname !== "/" ||
      parsed.search ||
      parsed.hash
    ) {
      throw new Error("For security, use http://127.0.0.1 with an explicit port and no extra path.");
    }
    return parsed.origin;
  };

  const fetchRunnerJson = async (origin, path, options = {}, token = null) => {
    const headers = { ...(options.headers || {}) };
    if (token) headers.Authorization = "Bearer " + token;

    const response = await fetch(origin + path, {
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      ...options,
      headers
    });

    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error("The local runner returned an unreadable response. Check that CMD is still running the runner.");
    }

    if (!response.ok) {
      const message = payload && typeof payload.message === "string"
        ? payload.message
        : "";
      const errors = {
        401: "The saved session or pairing code was not accepted.",
        403: "The runner rejected this website origin. Start it with the default BioToolsKit website origin.",
        409: "The runner is already paired. Verify the saved session or restart the runner for a new pairing code.",
        410: "The pairing code expired. Restart the runner and use its new code.",
        413: "The runner rejected an oversized request.",
        429: "The five pairing attempts have been used. Restart the runner for a new code."
      };
      throw new Error(message || errors[response.status] || ("The local runner returned HTTP " + response.status + "."));
    }
    return payload;
  };

  const readSavedSession = () => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (
        session &&
        typeof session.origin === "string" &&
        typeof session.token === "string" &&
        /^[A-Za-z0-9_-]{40,}$/.test(session.token)
      ) return session;
    } catch {
      // sessionStorage can be unavailable in restricted browsing modes.
    }
    return null;
  };

  const saveSession = session => {
    runnerSession = session;
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      setRunnerFeedback("Connected for this page only. Browser session storage is unavailable, so the token will not survive a reload.", "success");
    }
  };

  const forgetSession = () => {
    runnerSession = null;
    try { sessionStorage.removeItem(SESSION_KEY); } catch { /* Storage is optional. */ }
    setConnectionState(
      "disconnected",
      "Runner not verified",
      "Enter the URL and fresh one-time pairing code from CMD to connect again.",
      "Not connected"
    );
    runnerClearButton.hidden = true;
    runnerConnectButton.textContent = "Connect / Verify runner →";
    dockingSessionReset();
  };

  let dockingSession = null;

  const updatePocketControls = () => {
    const disabled =
      !pocketSupported || pocketBusy || preparationBusy ||
      dockingJobInProgress || pocketJobInProgress || !dockingSession;
    pocketFields.disabled = disabled;
    pocketSubmitButton.textContent = pocketBusy || pocketJobInProgress
      ? "Pocket prediction active…"
      : "Predict binding pockets locally";
  };

  const setPocketAvailability = capabilities => {
    const operations = new Set(
      capabilities && Array.isArray(capabilities.operations) ? capabilities.operations : []
    );
    pocketSupported = Boolean(
      capabilities &&
      capabilities.pocket_prediction_enabled === true &&
      operations.has("predict_pockets") &&
      operations.has("pocket_prediction_status") &&
      operations.has("download_pocket_artifact") &&
      operations.has("cleanup_pocket_prediction")
    );

    // Keep installation instructions available only when local P2Rank is not ready.
    pocketInstallInstructions.hidden = pocketSupported;
    updatePocketControls();
  };

  const setPreparationActionStatus = (element, message = "", state = "success") => {
    if (!element) return;
    element.textContent = message;
    element.dataset.state = state;
    element.hidden = !message;
  };

  const preparationSubmitStatus = role =>
    role === "receptor" ? preparationReceptorSubmitStatus : preparationLigandSubmitStatus;

  const updatePreparationControls = () => {
    const disabled =
      !preparationSupported || preparationBusy || dockingJobInProgress ||
      pocketBusy || pocketJobInProgress || !dockingSession;
    preparationReceptorFields.disabled = disabled;
    preparationLigandFields.disabled = disabled;
    // The receptor submit button starts disabled in the HTML. A disabled
    // attribute on the button is independent of its containing fieldset, so
    // explicitly gate it on both runner availability and completed review.
    preparationReceptorSubmit.disabled =
      disabled || !receptorInspection || !receptorRepairReady;
    preparationLigandSubmit.disabled =
      disabled || !ligandInspectionReady;
    updatePocketControls();
  };

  const updateLigandInputMode = () => {
    const mode = preparationLigandMode.value;
    const isSmiles = mode === "smiles";
    preparationLigandFileGroup.hidden = isSmiles;
    preparationLigandSmilesGroup.hidden = !isSmiles;
    if (isSmiles) return;

    const fileOptions = {
      sdf: {
        accept: ".sdf",
        button: "Browse SDF",
        help: "Maximum 8 MiB. Exactly one molecule per SDF file."
      },
      mol2: {
        accept: ".mol2",
        button: "Browse MOL2",
        help: "Maximum 8 MiB. Exactly one @<TRIPOS>MOLECULE record is allowed."
      },
      pdb: {
        accept: ".pdb",
        button: "Browse ligand PDB",
        help: "Maximum 8 MiB. Upload one isolated ligand residue only, not a protein or protein–ligand complex. PDB bond orders may need review."
      }
    };
    const option = fileOptions[mode] || fileOptions.sdf;
    preparationLigandFile.accept = option.accept;
    preparationLigandFileButton.textContent = option.button;
    preparationLigandFileHelp.textContent = option.help;
  };

  const setPreparationAvailability = capabilities => {
    const operations = new Set(
      capabilities && Array.isArray(capabilities.operations) ? capabilities.operations : []
    );
    preparationSupported = Boolean(
      capabilities &&
      capabilities.preparation_submission_enabled === true &&
      operations.has("prepare_receptor") &&
      operations.has("prepare_ligand") &&
      operations.has("preparation_status")
    );
    const structureTools = capabilities && capabilities.structure_tools
      ? capabilities.structure_tools
      : {};
    ligandEnumerationSupported = Boolean(
      capabilities &&
      structureTools.ligand_state_enumeration_enabled === true &&
      operations.has("enumerate_ligand_states")
    );
    preparationRuntimeVersion.textContent = capabilities && capabilities.runner_version
      ? "Connected Dock " + capabilities.runner_version
      : "Local Dock version: not connected";
    const advertisedFormats = capabilities && capabilities.preparation &&
      Array.isArray(capabilities.preparation.ligand_file_formats)
      ? capabilities.preparation.ligand_file_formats
      : ["sdf"];
    supportedLigandFileFormats = new Set(
      advertisedFormats.filter(format => ["sdf", "mol2", "pdb"].includes(format))
    );
    preparationLigandMode.querySelectorAll('option[value="sdf"], option[value="mol2"], option[value="pdb"]').forEach(option => {
      option.disabled = !supportedLigandFileFormats.has(option.value);
    });
    if (
      preparationLigandMode.value !== "smiles" &&
      !supportedLigandFileFormats.has(preparationLigandMode.value)
    ) {
      preparationLigandMode.value = supportedLigandFileFormats.has("sdf") ? "sdf" : "smiles";
    }
    updateLigandInputMode();
    updatePreparationControls();
    setPocketAvailability(capabilities);
  };

  const dockingSessionReset = () => {
    dockingSession = null;
    dockingFormFields.disabled = true;
    setPreparationAvailability(null);
    setDockingFeedback("Connect and verify your local Dock before configuring a docking job.", "error");
  };

  const validateCapabilities = capabilities => {
    if (
      !capabilities ||
      capabilities.api_version !== 1 ||
      capabilities.stage !== "job_execution_v1" ||
      capabilities.job_submission_enabled !== true
    ) {
      throw new Error("Docking jobs require the Dock job-execution API available from version 0.4.3 onward. For the current preparation and pocket-discovery workflow, use BioToolsKit Dock 0.5.2 or newer.");
    }

    const resources = capabilities.resources || {};
    const logicalCpus = Number(resources.logical_cpu_count);
    const maxJobCpu = Number(resources.max_job_cpu);
    if (
      !Number.isInteger(logicalCpus) || logicalCpus < 1 ||
      !Number.isInteger(maxJobCpu) || maxJobCpu < 1 ||
      maxJobCpu > Math.min(8, logicalCpus)
    ) {
      throw new Error("CPU-limit reporting requires Dock 0.4.3 or newer. Use BioToolsKit Dock 0.5.2 or newer for the current preparation and pocket-discovery workflow.");
    }
    return { capabilities, logicalCpus, maxJobCpu };
  };

  const configureCpuLimit = (logicalCpus, maxJobCpu) => {
    const input = $("docking-cpu");
    const note = $("docking-cpu-limit-note");
    input.max = String(maxJobCpu);
    const current = Number(input.value);
    if (!Number.isInteger(current) || current < 1) {
      input.value = String(Math.min(4, maxJobCpu));
    } else if (current > maxJobCpu) {
      input.value = String(maxJobCpu);
    }
    note.textContent =
      "Detected " + logicalCpus + " logical CPU cores. This runner allows up to " +
      maxJobCpu + " threads for one docking job.";
  };

  const syncDockingBoxConfirmationAppearance = () => {
    const confirmed = dockingBoxConfirmation.checked;
    dockingBoxConfirmationLabel?.classList.toggle("is-confirmed", confirmed);
    dockingBoxConfirmationLabel?.style.setProperty("color", confirmed ? "#70b7ff" : "#ef7474", "important");
    dockingBoxConfirmation.style.setProperty("accent-color", confirmed ? "#4b9cff" : "#e36b6b", "important");
  };

  dockingBoxConfirmation.addEventListener("input", syncDockingBoxConfirmationAppearance);
  dockingBoxConfirmation.addEventListener("change", syncDockingBoxConfirmationAppearance);
  dockingBoxConfirmation.addEventListener("click", () => {
    window.requestAnimationFrame(syncDockingBoxConfirmationAppearance);
  });
  dockingForm.addEventListener("reset", () => {
    window.requestAnimationFrame(syncDockingBoxConfirmationAppearance);
  });
  syncDockingBoxConfirmationAppearance();

  const resetDockingBoxConfirmation = () => {
    if (dockingBoxConfirmation.checked) {
      dockingBoxConfirmation.checked = false;
      setDockingFeedback(
        "The binding-site box changed. Review the new coordinates and dimensions, then confirm them before docking."
      );
    }
    syncDockingBoxConfirmationAppearance();
    scheduleMolecularViewerRefresh();
  };

  dockingBoxFieldIds.forEach(id => {
    $(id).addEventListener("input", resetDockingBoxConfirmation);
    $(id).addEventListener("change", resetDockingBoxConfirmation);
  });

  const setRunnerBusy = busy => {
    runnerBusy = busy;
    runnerConnectButton.disabled = busy;
    runnerClearButton.disabled = busy;
    runnerConnectButton.textContent = busy ? "Connecting…" : "Connect / Verify runner →";
  };

  const setRunnerConnected = (origin, token, resources, capabilities) => {
    runnerSession = { origin, token };
    dockingSession = { origin, token };
    configureCpuLimit(resources.logicalCpus, resources.maxJobCpu);
    setPreparationAvailability(capabilities);
    setConnectionState(
      "connected",
      "BioToolsKit Dock connected",
      "Secure local connection verified. Docking jobs will run on this computer.",
      "Version " + capabilities.runner_version
    );
    runnerConnectButton.textContent = "Verify connection again";
    runnerClearButton.hidden = false;
    runnerCodeInput.value = "";
    dockingFormFields.disabled = false;
    setRunnerFeedback(
      "Connected successfully. CPU capacity was detected from this computer and applied to the docking settings.",
      "success"
    );
    setDockingFeedback(
      "Local runner ready. Add the Step 02 outputs or choose compatible PDBQT inputs, then configure the scientifically justified binding-site box.",
      "success"
    );
    restoreSavedJob(origin);
    restoreSavedPreparation(origin);
    restoreSavedPocketPrediction(origin);
  };

  const verifySavedSession = async (origin, saved) => {
    const capabilities = await fetchRunnerJson(
      origin, "/v1/capabilities", { method: "GET" }, saved.token
    );
    const resources = validateCapabilities(capabilities);
    setRunnerConnected(origin, saved.token, resources, capabilities);
  };

  runnerConnectButton.addEventListener("click", async () => {
    if (runnerBusy) return;

    let origin;
    try {
      origin = normaliseRunnerOrigin(runnerUrlInput.value);
    } catch (error) {
      setRunnerFeedback(error.message, "error");
      runnerUrlInput.focus();
      return;
    }

    const code = runnerCodeInput.value.trim();
    const saved = runnerSession || readSavedSession();

    setRunnerBusy(true);
    setRunnerFeedback("Checking the local runner and any saved browser session…");
    setConnectionState("checking", "Checking local runner…", "Contacting the loopback service after your action.", "Checking");

    try {
      if (saved && saved.origin === origin) {
        try {
          await verifySavedSession(origin, saved);
          return;
        } catch (error) {
          if (!/saved session or pairing code was not accepted/i.test(error.message)) {
            throw error;
          }
          try { sessionStorage.removeItem(SESSION_KEY); } catch { /* Storage is optional. */ }
          runnerSession = null;
          dockingSession = null;
        }
      }

      const health = await fetchRunnerJson(origin, "/v1/health");
      if (
        !["BioToolsKit Dock", "BioToolsKit Local Runner"].includes(health.service) ||
        health.api_version !== 1
      ) {
        throw new Error("The service at this address is not a supported BioToolsKit Dock API.");
      }
      if (health.paired) {
        throw new Error("This runner is already paired but this browser has no valid saved token. Restart the runner to generate a fresh code.");
      }
      if (!code) {
        throw new Error("Paste the current one-time pairing code printed in CMD. It is valid for ten minutes.");
      }

      setRunnerFeedback("Pairing this browser with your local computer…");
      const paired = await fetchRunnerJson(origin, "/v1/pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code })
      });
      if (paired.paired !== true || typeof paired.token !== "string" || paired.token.length < 40) {
        throw new Error("The runner returned an invalid pairing response.");
      }

      saveSession({ origin, token: paired.token });
      const capabilities = await fetchRunnerJson(
        origin,
        "/v1/capabilities",
        { method: "GET" },
        paired.token
      );
      const resources = validateCapabilities(capabilities);
      setRunnerConnected(origin, paired.token, resources, capabilities);
    } catch (error) {
      const isNetwork = error && (
        error.name === "TypeError" ||
        /failed to fetch|networkerror|load failed/i.test(error.message)
      );
      setConnectionState(
        "disconnected",
        "Runner connection not completed",
        isNetwork
          ? "The browser could not reach the local runner. Confirm CMD is running and allow Loopback / Local Network Access if prompted."
          : error.message,
        "Not connected"
      );
      setRunnerFeedback(error.message, "error");
      dockingSessionReset();
    } finally {
      setRunnerBusy(false);
    }
  });

  runnerClearButton.addEventListener("click", () => {
    forgetSession();
    runnerUrlInput.value = "";
    runnerCodeInput.value = "";
    setRunnerFeedback("The saved session was removed from this browser tab.", "success");
  });

  const savedAtLoad = readSavedSession();
  if (savedAtLoad) {
    runnerUrlInput.value = savedAtLoad.origin;
    setConnectionState(
      "saved",
      "Saved runner session found",
      "Select Connect / Verify runner to check the saved token. No local request is made until you click the button.",
      "Awaiting verification"
    );
    setRunnerFeedback("A saved session is available in this tab. Click Connect / Verify runner to confirm the runner is still active.");
  }

  // Add consistent keyboard- and pointer-accessible steppers to numeric fields.
  const installNumberSteppers = root => {
    if (!root) return;
    root.querySelectorAll('input[type="number"]').forEach(input => {
      if (input.parentElement.classList.contains("docking-number-control")) return;

      const label = input.closest("label");
      const fieldName = label && label.firstChild
        ? label.firstChild.textContent.trim()
        : input.id.replaceAll("-", " ");

      const wrapper = document.createElement("span");
      wrapper.className = "docking-number-control";
      input.parentNode.insertBefore(wrapper, input);
      wrapper.appendChild(input);

      const controls = document.createElement("span");
      controls.className = "docking-number-steppers";
      controls.setAttribute("aria-label", fieldName + " step controls");

      const stepValue = input.getAttribute("step");
      const increment = stepValue && stepValue !== "any" ? Number(stepValue) : 0.1;
      const precision = stepValue === "any"
        ? 1
        : Math.min(8, Math.max(0, (stepValue || "1").split(".")[1]?.length || 0));

      const adjust = direction => {
        const current = input.value === ""
          ? (Number.isFinite(Number(input.min)) ? Number(input.min) : 0)
          : Number(input.value);
        const min = input.min === "" ? -Infinity : Number(input.min);
        const max = input.max === "" ? Infinity : Number(input.max);
        const next = current + direction * increment;
        const bounded = Math.min(max, Math.max(min, next));
        input.value = String(Number(bounded.toFixed(precision)));
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      };

      [
        { direction: 1, label: "Increase " + fieldName },
        { direction: -1, label: "Decrease " + fieldName }
      ].forEach(control => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "docking-number-step";
        button.dataset.direction = control.direction > 0 ? "up" : "down";
        button.setAttribute("aria-label", control.label);
        button.title = control.label;
        button.addEventListener("click", () => adjust(control.direction));
        controls.appendChild(button);
      });

      wrapper.appendChild(controls);
    });
  };

  installNumberSteppers(dockingForm);
  installNumberSteppers(preparationReceptorForm);
  installNumberSteppers(preparationLigandForm);
  installNumberSteppers(pocketForm);

  const formatFileSize = bytes => {
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + " MiB";
    if (bytes >= 1024) return (bytes / 1024).toFixed(1) + " KiB";
    return bytes + " bytes";
  };

  [
    ["docking-receptor-file", "docking-receptor-filename"],
    ["docking-ligand-file", "docking-ligand-filename"]
  ].forEach(([inputId, labelId]) => {
    const input = $(inputId);
    const label = $(labelId);
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      label.textContent = file ? file.name + " · " + formatFileSize(file.size) : "No file selected";
      label.title = file ? file.name : "";
      label.classList.toggle("has-file", Boolean(file));
      updateMolecularViewerAvailability();
      scheduleMolecularViewerRefresh();
    });
  });

  const setFormDisabled = disabled => {
    const locked = Boolean(
      disabled || preparationBusy || pocketBusy || pocketJobInProgress
    );
    dockingFormFields.disabled = locked;
    dockingSubmitButton.textContent = locked ? "Local task active…" : "Run docking locally →";
    updatePreparationControls();
  };

  const formatElapsed = totalSeconds => {
    const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    const pad = value => String(value).padStart(2, "0");
    return hours > 0
      ? pad(hours) + ":" + pad(minutes) + ":" + pad(remainder)
      : pad(minutes) + ":" + pad(remainder);
  };

  const stopProgressClock = (finalSeconds = null, fallbackText = "00:00") => {
    if (progressClockTimer !== null) {
      window.clearInterval(progressClockTimer);
      progressClockTimer = null;
    }
    progressStartedAtMs = null;
    progressStartedAtKey = null;
    dockingProgressElapsed.textContent = Number.isFinite(Number(finalSeconds)) && finalSeconds !== null
      ? formatElapsed(finalSeconds)
      : fallbackText;
  };

  const updateProgressClock = () => {
    if (!Number.isFinite(progressStartedAtMs)) return;
    const elapsed = Math.max(0, Math.floor((Date.now() - progressStartedAtMs) / 1000));
    dockingProgressElapsed.textContent = formatElapsed(elapsed);
  };

  const startProgressClock = startedAt => {
    const parsedStart = Date.parse(startedAt || "");
    const startKey = Number.isFinite(parsedStart) ? String(parsedStart) : "local-start";
    if (progressStartedAtKey !== startKey) {
      if (progressClockTimer !== null) window.clearInterval(progressClockTimer);
      progressStartedAtKey = startKey;
      progressStartedAtMs = Number.isFinite(parsedStart) ? parsedStart : Date.now();
      updateProgressClock();
      progressClockTimer = window.setInterval(updateProgressClock, 1000);
    } else {
      updateProgressClock();
    }
  };

  const setDockingProgress = job => {
    dockingProgressPanel.hidden = false;
    dockingProgressTrack.classList.remove("is-queued", "is-complete", "is-stopped");
    dockingProgressFill.removeAttribute("aria-valuenow");

    if (job.status === "queued") {
      stopProgressClock(null, "Queued");
      dockingProgressTrack.classList.add("is-queued");
      dockingProgressLabel.textContent = "Queued for local execution";
      dockingProgressNote.textContent = "Waiting for the local runner to start AutoDock Vina. One active docking job is allowed at a time.";
      dockingProgressFill.setAttribute("aria-valuetext", "Docking job queued and waiting for the local runner");
      return;
    }

    if (job.status === "running") {
      dockingProgressLabel.textContent = "AutoDock Vina is searching the binding space";
      dockingProgressNote.textContent = "Live activity indicator · elapsed time below. Vina does not provide a reliable percentage-complete value.";
      startProgressClock(job.started_at);
      dockingProgressFill.setAttribute(
        "aria-valuetext",
        "AutoDock Vina is running. Elapsed time " + dockingProgressElapsed.textContent +
        ". Completion percentage is not available."
      );
      return;
    }

    if (job.status === "completed") {
      stopProgressClock(job.elapsed_seconds);
      dockingProgressTrack.classList.add("is-complete");
      dockingProgressFill.setAttribute("aria-valuenow", "100");
      dockingProgressFill.setAttribute("aria-valuetext", "Docking completed");
      dockingProgressLabel.textContent = "Docking completed";
      dockingProgressNote.textContent = "AutoDock Vina finished successfully. Review the affinity results and download the output files.";
      return;
    }

    stopProgressClock(job.elapsed_seconds);
    dockingProgressTrack.classList.add("is-stopped");
    dockingProgressFill.setAttribute(
      "aria-valuetext",
      job.status === "cancelled" ? "Docking cancelled" : "Docking stopped before completion"
    );
    dockingProgressLabel.textContent = job.status === "cancelled" ? "Docking cancelled" : "Docking stopped";
    dockingProgressNote.textContent = job.status === "cancelled"
      ? "The local runner has stopped the Vina process."
      : "The local runner could not complete this docking job. Check the diagnostic logs below.";
  };

  const setDockingJobUi = (job, restored = false) => {
    dockingResults.hidden = false;
    setDockingProgress(job);
    dockingJobState.textContent = String(job.status || "unknown").toUpperCase();

    if (job.status === "queued") {
      dockingBestComplex.hidden = true;
      dockingJobInProgress = true;
      updatePreparationControls();
      dockingJobTitle.textContent = "Docking job queued";
      dockingJobDetail.textContent = "The local runner accepted the structures and is preparing to start AutoDock Vina.";
      dockingCancelButton.hidden = false;
      dockingCleanupButton.hidden = true;
      setFormDisabled(true);
      return;
    }

    if (job.status === "running") {
      dockingBestComplex.hidden = true;
      dockingJobInProgress = true;
      updatePreparationControls();
      dockingJobTitle.textContent = "Docking in progress";
      dockingJobDetail.textContent = "AutoDock Vina is running on this computer. You can continue on this page or return to it in this browser tab.";
      dockingCancelButton.hidden = false;
      dockingCleanupButton.hidden = true;
      setFormDisabled(true);
      return;
    }

    dockingJobInProgress = false;
    updatePreparationControls();
    dockingCancelButton.hidden = true;
    dockingCleanupButton.hidden = false;
    setFormDisabled(true);

    if (job.status === "completed") {
      dockingJobTitle.textContent = "Docking completed";
      dockingJobDetail.textContent = "AutoDock Vina finished in " +
        (Number.isFinite(job.elapsed_seconds) ? job.elapsed_seconds.toFixed(2) + " seconds." : "this session.");
      setDockingFeedback("Docking completed on your computer. Review the affinity table and download the output files.", "success");
      showAffinities(job.affinities);
    } else if (job.status === "cancelled") {
      dockingJobTitle.textContent = "Docking cancelled";
      dockingJobDetail.textContent = "The local runner stopped the Vina process.";
      setDockingFeedback("Docking was cancelled. Diagnostic files may still be available for download.", "error");
      showAffinities(job.affinities);
    } else {
      dockingJobTitle.textContent = "Docking failed";
      dockingJobDetail.textContent = job.error || "AutoDock Vina could not complete this job.";
      setDockingFeedback(job.error || "The docking job failed. Check the available logs.", "error");
      showAffinities(job.affinities);
    }

    showJobFiles(job);
    if (restored) {
      setDockingFeedback("Restored the previous job status from this browser tab.", "success");
    }
  };

  const getSavedJob = () => {
    try {
      const raw = sessionStorage.getItem(JOB_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (
        saved &&
        typeof saved.origin === "string" &&
        typeof saved.job_id === "string" &&
        /^[0-9a-f]{32}$/.test(saved.job_id)
      ) return saved;
    } catch {
      // sessionStorage is optional.
    }
    return null;
  };

  const saveJobId = jobId => {
    activeJobId = jobId;
    try {
      sessionStorage.setItem(
        JOB_KEY,
        JSON.stringify({ origin: dockingSession.origin, job_id: jobId })
      );
    } catch {
      // The current page can still monitor the job.
    }
  };

  const forgetJobId = () => {
    activeJobId = null;
    try { sessionStorage.removeItem(JOB_KEY); } catch { /* Storage is optional. */ }
  };

  const showAffinities = affinities => {
    dockingAffinityBody.replaceChildren();
    if (!Array.isArray(affinities) || !affinities.length) {
      dockingAffinityResults.hidden = true;
      return;
    }

    affinities.forEach(item => {
      const row = document.createElement("tr");
      [
        item.mode,
        Number.isFinite(item.affinity_kcal_mol) ? item.affinity_kcal_mol.toFixed(2) : "—",
        Number.isFinite(item.rmsd_lb) ? item.rmsd_lb.toFixed(3) : "—",
        Number.isFinite(item.rmsd_ub) ? item.rmsd_ub.toFixed(3) : "—"
      ].forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = String(value);
        row.appendChild(cell);
      });
      dockingAffinityBody.appendChild(row);
    });
    dockingAffinityResults.hidden = false;
  };

  const clearDownloadLinks = () => {
    downloadUrls.forEach(url => URL.revokeObjectURL(url));
    downloadUrls = [];
    dockingDownloadList.replaceChildren();
    dockingDownloads.hidden = true;
    dockingBestComplex.hidden = true;
  };

  const downloadArtifact = async filename => {
    if (!ALLOWED_FILES.has(filename) || !activeJobId || !dockingSession) return;
    const response = await fetch(
      dockingSession.origin + "/v1/jobs/" + activeJobId + "/files/" + encodeURIComponent(filename),
      {
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        headers: { Authorization: "Bearer " + dockingSession.token }
      }
    );
    if (!response.ok) {
      let message = "Could not download " + filename + ".";
      try {
        const payload = await response.json();
        if (payload && payload.message) message = payload.message;
      } catch { /* Keep generic error. */ }
      throw new Error(message);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    downloadUrls.push(url);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
      downloadUrls = downloadUrls.filter(item => item !== url);
    }, 60000);
  };

  const showBestAffinityComplex = job => {
    const filenames = Array.isArray(job?.files) ? job.files : [];
    const available = job?.status === "completed" &&
      filenames.includes("best_affinity_complex.pdb");
    dockingBestComplex.hidden = !available;
    if (!available) return;

    const affinities = Array.isArray(job.affinities) ? job.affinities : [];
    const best = affinities
      .filter(item => Number.isFinite(item.affinity_kcal_mol))
      .reduce((current, item) => (
        !current || item.affinity_kcal_mol < current.affinity_kcal_mol ? item : current
      ), null);
    dockingBestComplexDetail.textContent = best
      ? "Mode " + best.mode + " · Vina score " + best.affinity_kcal_mol.toFixed(2) +
        " kcal/mol. Contains the prepared receptor and its matching ligand pose."
      : "Contains the prepared receptor and the top-ranked returned ligand pose.";
    dockingBestComplexDownload.textContent = "Download complex PDB";
    dockingBestComplexDownload.disabled = false;
  };

  dockingBestComplexDownload.addEventListener("click", async () => {
    dockingBestComplexDownload.disabled = true;
    dockingBestComplexDownload.textContent = "Preparing…";
    try {
      await downloadArtifact("best_affinity_complex.pdb");
      dockingBestComplexDownload.textContent = "Download again";
    } catch (error) {
      setDockingFeedback(error.message, "error");
      dockingBestComplexDownload.textContent = "Retry download";
    } finally {
      dockingBestComplexDownload.disabled = false;
    }
  });

  const showJobFiles = job => {
    clearDownloadLinks();
    const filenames = Array.isArray(job?.files) ? job.files : [];
    showBestAffinityComplex(job);
    filenames
      .filter(name => ALLOWED_FILES.has(name) && name !== "best_affinity_complex.pdb")
      .forEach(filename => {
        const row = document.createElement("div");
        row.className = "docking-download-row";
        row.setAttribute("role", "listitem");

        const info = document.createElement("div");
        info.className = "docking-download-info";

        const fileName = document.createElement("strong");
        fileName.className = "docking-download-filename";
        fileName.textContent = filename;

        const fileType = document.createElement("small");
        fileType.className = "docking-download-filetype";
        fileType.textContent = filename === "docked_poses.pdb"
          ? "All docked poses · multi-model PDB"
          : filename === "docked_poses.pdbqt"
            ? "Raw AutoDock Vina pose output"
            : "Execution log";

        info.appendChild(fileName);
        info.appendChild(fileType);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "docking-download-action";
        button.textContent = "Download";
        button.addEventListener("click", async () => {
          button.disabled = true;
          button.textContent = "Preparing…";
          try {
            await downloadArtifact(filename);
            button.textContent = "Download again";
          } catch (error) {
            setDockingFeedback(error.message, "error");
            button.textContent = "Retry download";
          } finally {
            button.disabled = false;
          }
        });

        row.appendChild(info);
        row.appendChild(button);
        dockingDownloadList.appendChild(row);
      });
    dockingDownloads.hidden = dockingDownloadList.childElementCount === 0;
  };

  const fetchJobJson = async (path, options = {}) => {
    if (!dockingSession) throw new Error("Connect the local runner before managing a docking job.");
    return fetchRunnerJson(dockingSession.origin, path, options, dockingSession.token);
  };

  const stopPolling = () => {
    if (pollTimer !== null) {
      window.clearTimeout(pollTimer);
      pollTimer = null;
    }
  };

  const pollJob = async () => {
    if (!activeJobId || pollBusy || !dockingSession) return;
    pollBusy = true;
    try {
      const job = await fetchJobJson("/v1/jobs/" + activeJobId);
      setDockingJobUi(job);
      if (["completed", "failed", "cancelled"].includes(job.status)) {
        stopPolling();
      } else {
        pollTimer = window.setTimeout(pollJob, 1500);
      }
    } catch (error) {
      if (/not found in this runner session|job was not found/i.test(error.message)) {
        stopPolling();
        stopProgressClock(null, "Unavailable");
        dockingProgressPanel.hidden = false;
        dockingProgressTrack.classList.add("is-stopped");
        dockingProgressLabel.textContent = "Job status unavailable";
        dockingProgressNote.textContent = "The runner was restarted or its in-memory job record is no longer available.";
        dockingProgressFill.setAttribute("aria-valuetext", "Job status unavailable");
        forgetJobId();
        dockingJobState.textContent = "UNAVAILABLE";
        dockingJobTitle.textContent = "Job record unavailable";
        dockingJobDetail.textContent = "The runner was restarted or its in-memory job list no longer contains this job. Check the BioToolsKit jobs folder for files from the earlier run.";
        dockingCancelButton.hidden = true;
        dockingCleanupButton.hidden = true;
        setFormDisabled(false);
        setDockingFeedback(dockingJobDetail.textContent, "error");
      } else {
        dockingJobDetail.textContent = error.message + " Retrying status check…";
        pollTimer = window.setTimeout(pollJob, 3000);
      }
    } finally {
      pollBusy = false;
    }
  };

  const restoreSavedJob = origin => {
    const saved = getSavedJob();
    if (!saved || saved.origin !== origin) return;

    activeJobId = saved.job_id;
    dockingResults.hidden = false;
    dockingJobTitle.textContent = "Restoring previous docking job…";
    dockingJobDetail.textContent = "Checking the saved job ID against the local runner.";
    dockingJobState.textContent = "RESTORING";
    setFormDisabled(true);
    document.getElementById("docking-results").scrollIntoView({ behavior: "smooth", block: "start" });
    pollJob();
  };

  const fileToBase64 = async file => {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const chunks = [];
    const chunkSize = 32768;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      chunks.push(String.fromCharCode.apply(
        null,
        bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length))
      ));
    }
    return btoa(chunks.join(""));
  };

  const PREPARATION_FILE_SET = new Set([
    "prepared_receptor.pdbqt",
    "prepared_receptor.prepare.json",
    "prepared_receptor.prepare.log",
    "prepared_receptor.meeko.json",
    "prepared_ligand.pdbqt",
    "prepared_ligand.prepare.json",
    "prepared_ligand.prepare.log",
    "prepared_ligand.normalized.sdf"
  ]);
  const PREPARATION_ROLE_FILES = {
    receptor: new Set([
      "prepared_receptor.pdbqt",
      "prepared_receptor.prepare.json",
      "prepared_receptor.prepare.log",
      "prepared_receptor.meeko.json"
    ]),
    ligand: new Set([
      "prepared_ligand.pdbqt",
      "prepared_ligand.prepare.json",
      "prepared_ligand.prepare.log",
      "prepared_ligand.normalized.sdf"
    ])
  };
  const PREPARATION_ROLE_OUTPUTS = {
    receptor: "prepared_receptor.pdbqt",
    ligand: "prepared_ligand.pdbqt"
  };

  const preparationJobMismatch = (job, role) => {
    if (!job || job.structure_type !== role) {
      return "Local Dock reported this as a " +
        (job?.structure_type || "unknown") +
        " job, but the " + role + " conversion was requested. Update and restart BioToolsKit Dock, then retry.";
    }

    const files = Array.isArray(job.files) ? job.files : [];
    const otherRole = role === "receptor" ? "ligand" : "receptor";
    const otherOutput = PREPARATION_ROLE_OUTPUTS[otherRole];
    if (files.includes(otherOutput)) {
      return "Local Dock returned " + otherOutput + " for a " + role +
        " request. This mismatched output has been blocked; update and restart BioToolsKit Dock.";
    }

    if (job.status === "completed") {
      const expectedOutput = PREPARATION_ROLE_OUTPUTS[role];
      if (
        !job.result ||
        job.result.structure_type !== role ||
        job.result.output_file !== expectedOutput ||
        !files.includes(expectedOutput)
      ) {
        return "The local service did not return the expected " + expectedOutput +
          " for this " + role + " request. No file was added to Step 03. Check the local Dock diagnostic log and update/restart Dock.";
      }
    }
    return "";
  };

  const savePreparationRecords = () => {
    if (!dockingSession) return;
    try {
      sessionStorage.setItem(PREPARATION_KEY, JSON.stringify({
        origin: dockingSession.origin,
        receptor: preparationRecords.receptor?.id || null,
        ligand: preparationRecords.ligand?.id || null
      }));
    } catch { /* The current page can still monitor local tasks. */ }
  };

  const forgetPreparationRecord = role => {
    if (role !== "receptor" && role !== "ligand") return;
    preparationRecords[role] = null;
    savePreparationRecords();
  };

  const preparationResultPanel = role => (
    role === "receptor" ? preparationReceptorResultsPanel : preparationLigandResultsPanel
  );

  const preparationResultList = role => (
    role === "receptor" ? preparationReceptorDownloadList : preparationLigandDownloadList
  );

  const preparationCleanupControl = role => (
    role === "receptor" ? preparationReceptorCleanupButton : preparationLigandCleanupButton
  );

  const preparationTransferControl = role => (
    role === "receptor" ? preparationReceptorTransferStatus : preparationLigandTransferStatus
  );

  const stopPreparationPolling = () => {
    if (preparationPollTimer !== null) {
      window.clearTimeout(preparationPollTimer);
      preparationPollTimer = null;
    }
  };

  const stopPreparationClock = (seconds = null, fallback = "00:00") => {
    if (preparationClockTimer !== null) {
      window.clearInterval(preparationClockTimer);
      preparationClockTimer = null;
    }
    preparationStartedAtMs = null;
    preparationProgressElapsed.textContent = seconds === null ? fallback : formatElapsed(seconds);
  };

  const updatePreparationClock = () => {
    if (!Number.isFinite(preparationStartedAtMs)) return;
    preparationProgressElapsed.textContent = formatElapsed(
      Math.max(0, Math.floor((Date.now() - preparationStartedAtMs) / 1000))
    );
  };

  const startPreparationClock = startedAt => {
    const parsed = Date.parse(startedAt || "");
    preparationStartedAtMs = Number.isFinite(parsed) ? parsed : Date.now();
    updatePreparationClock();
    if (preparationClockTimer !== null) window.clearInterval(preparationClockTimer);
    preparationClockTimer = window.setInterval(updatePreparationClock, 1000);
  };

  const setPreparationBusy = busy => {
    preparationBusy = busy;
    preparationReceptorSubmit.textContent = busy ? "Preparing protein…" : "Prepare protein locally";
    preparationLigandSubmit.textContent = busy ? "Preparing ligand…" : "Prepare selected ligand state";
    setFormDisabled(busy || dockingJobInProgress || pocketBusy || pocketJobInProgress);
    updatePreparationControls();
  };

  const clearPreparationDownloads = role => {
    if (role !== "receptor" && role !== "ligand") return;
    preparationDownloadUrls[role].forEach(url => URL.revokeObjectURL(url));
    preparationDownloadUrls[role] = [];
    preparationResultList(role).replaceChildren();
  };

  const fetchPreparationFile = async (filename, role) => {
    const record = preparationRecords[role];
    if (!PREPARATION_FILE_SET.has(filename) || !record?.id || !dockingSession) {
      throw new Error("That preparation file is not available.");
    }
    const response = await fetch(
      dockingSession.origin + "/v1/preparations/" + record.id +
        "/files/" + encodeURIComponent(filename),
      {
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        headers: { Authorization: "Bearer " + dockingSession.token }
      }
    );
    if (!response.ok) {
      let message = "Could not retrieve " + filename + ".";
      try {
        const payload = await response.json();
        if (payload && payload.message) message = payload.message;
      } catch { /* Keep generic error. */ }
      throw new Error(message);
    }
    return response.blob();
  };

  const assignPreparedPdbqt = async (filename, role) => {
    const blob = await fetchPreparationFile(filename, role);
    const file = new File([blob], filename, { type: "application/octet-stream" });
    const input = role === "receptor" ? $("docking-receptor-file") : $("docking-ligand-file");
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    const message = (role === "receptor" ? "Protein" : "Ligand") +
      " output added to Step 03. The page will stay here; continue to docking when ready.";
    preparationTransferControl(role).textContent = "✓ " + message;
    preparationFeedback.textContent = message;
    preparationFeedback.dataset.state = "success";
    setDockingFeedback(
      (role === "receptor" ? "Receptor" : "Ligand") +
      " input added from Step 02. Review the binding-site box and Vina settings before running.",
      "success"
    );
  };

  const showPreparationFiles = (files, role) => {
    clearPreparationDownloads(role);
    const targetList = preparationResultList(role);
    const allowedFiles = PREPARATION_ROLE_FILES[role];
    const names = Array.isArray(files) && allowedFiles
      ? files.filter(name => allowedFiles.has(name))
      : [];
    names.forEach(filename => {
      const row = document.createElement("div");
      row.className = "docking-download-row";
      row.setAttribute("role", "listitem");
      const info = document.createElement("div");
      info.className = "docking-download-info";
      const name = document.createElement("strong");
      name.className = "docking-download-filename";
      name.textContent = filename;
      const description = document.createElement("small");
      description.className = "docking-download-filetype";
      description.textContent = filename.endsWith(".pdbqt")
        ? "Initial PDBQT conversion — review before docking"
        : filename.endsWith(".json")
          ? "Meeko metadata or preparation report"
          : filename.endsWith(".sdf")
            ? "Hydrogenated and optionally optimized ligand"
            : "Preparation diagnostic log";
      info.appendChild(name);
      info.appendChild(description);

      const actions = document.createElement("div");
      actions.className = "docking-preparation-file-actions";
      const download = document.createElement("button");
      download.type = "button";
      download.className = "docking-download-action";
      download.textContent = "Download";
      download.addEventListener("click", async () => {
        download.disabled = true;
        download.textContent = "Preparing…";
        try {
          const blob = await fetchPreparationFile(filename, role);
          const url = URL.createObjectURL(blob);
          preparationDownloadUrls[role].push(url);
          const link = document.createElement("a");
          link.href = url;
          link.download = filename;
          link.style.display = "none";
          document.body.appendChild(link);
          link.click();
          link.remove();
          window.setTimeout(() => {
            URL.revokeObjectURL(url);
            preparationDownloadUrls[role] = preparationDownloadUrls[role].filter(item => item !== url);
          }, 60000);
          download.textContent = "Download again";
        } catch (error) {
          preparationFeedback.textContent = error.message;
          preparationFeedback.dataset.state = "error";
          download.textContent = "Retry download";
        } finally {
          download.disabled = false;
        }
      });
      actions.appendChild(download);

      const isPreparedFile = (
        (role === "receptor" && filename === "prepared_receptor.pdbqt") ||
        (role === "ligand" && filename === "prepared_ligand.pdbqt")
      );
      if (isPreparedFile) {
        const use = document.createElement("button");
        use.type = "button";
        use.className = "docking-preparation-use-button";
        use.textContent = "Add to Step 03";
        use.addEventListener("click", async () => {
          use.disabled = true;
          use.textContent = "Adding…";
          try {
            await assignPreparedPdbqt(filename, role);
            use.textContent = "Added to Step 03 ✓";
            use.dataset.state = "success";
          } catch (error) {
            preparationFeedback.textContent = error.message;
            preparationFeedback.dataset.state = "error";
            use.textContent = "Retry adding";
          } finally {
            use.disabled = false;
          }
        });
        actions.appendChild(use);
      }
      row.appendChild(info);
      row.appendChild(actions);
      targetList.appendChild(row);
    });
  };

  const renderPreparationResult = (job, role) => {
    const record = preparationRecords[role] || { id: activePreparationId };
    record.status = job.status;
    record.files = Array.isArray(job.files)
      ? job.files.filter(name => PREPARATION_ROLE_FILES[role].has(name))
      : [];
    preparationRecords[role] = record;
    savePreparationRecords();

    const mismatch = preparationJobMismatch(job, role);
    if (mismatch) {
      preparationResultPanel(role).hidden = true;
      preparationCleanupControl(role).hidden = !record.id;
      preparationTransferControl(role).textContent = "";
      preparationFeedback.textContent = mismatch;
      preparationFeedback.dataset.state = "error";
      showPreparationFiles([], role);
      return;
    }

    showPreparationFiles(record.files, role);
    preparationResultPanel(role).hidden = record.files.length === 0 && job.status !== "completed";
    preparationCleanupControl(role).hidden = !record.id;
    if (job.status === "failed" && !record.files.length) {
      preparationTransferControl(role).textContent = "";
    }
    updateMolecularViewerAvailability();
    scheduleMolecularViewerRefresh();
  };

  const positionPreparationProgress = role => {
    const form = role === "receptor" ? preparationReceptorForm : preparationLigandForm;
    if (form && preparationProgressPanel.previousElementSibling !== form) {
      form.insertAdjacentElement("afterend", preparationProgressPanel);
    }
  };

  const scrollToPreparationResults = role => {
    const results = preparationResultPanel(role);
    const target = results.hidden ? preparationProgressPanel : results;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  const setPreparationJobUi = (job, role) => {
    positionPreparationProgress(role);
    preparationProgressPanel.hidden = false;
    preparationProgressTrack.classList.remove("is-queued", "is-complete", "is-stopped");
    preparationProgressFill.removeAttribute("aria-valuenow");

    const mismatch = preparationJobMismatch(job, role);
    if (mismatch) {
      setPreparationActionStatus(preparationSubmitStatus(role), "Failed", "error");
      preparationProgressFill.setAttribute("aria-valuetext", "Preparation result did not match the requested structure type");
      preparationProgressTitle.textContent = "Structure-type mismatch";
      preparationProgressDetail.textContent = mismatch;
      preparationFeedback.textContent = mismatch;
      preparationFeedback.dataset.state = "error";

      if (["queued", "running"].includes(job?.status)) {
        preparationProgressTrack.classList.remove("is-complete", "is-stopped");
        preparationProgressTrack.classList.add("is-queued");
        if (job.status === "running") {
          startPreparationClock(job.started_at);
          preparationProgressDetail.textContent += " The local job is still running; wait for it to stop before retrying.";
        }
        setPreparationBusy(true);
      } else {
        stopPreparationClock(job?.elapsed_seconds ?? null, "Unavailable");
        preparationProgressTrack.classList.add("is-stopped");
        renderPreparationResult(job || {}, role);
        setPreparationBusy(false);
        scrollToPreparationResults(role);
      }
      return;
    }

    const roleLabel = role === "receptor" ? "protein receptor" : "ligand";
    if (job.status === "queued") {
      stopPreparationClock(null, "Queued");
      preparationProgressTrack.classList.add("is-queued");
      preparationProgressTitle.textContent = "Initial " + roleLabel + " conversion queued";
      preparationProgressDetail.textContent = "Waiting for the local Dock preparation worker.";
      return;
    }
    if (job.status === "running") {
      preparationProgressTitle.textContent = role === "receptor"
        ? "Running initial receptor conversion with Meeko"
        : "Running initial ligand conversion with RDKit and Meeko";
      preparationProgressDetail.textContent = "The local conversion is running. The elapsed timer reports real time; no estimated percentage is shown.";
      startPreparationClock(job.started_at);
      preparationProgressFill.setAttribute("aria-valuetext", "Local structure conversion is running.");
      return;
    }

    stopPreparationClock(job.elapsed_seconds);
    renderPreparationResult(job, role);
    if (job.status === "completed") {
      setPreparationActionStatus(preparationSubmitStatus(role), "Prepared");
      preparationProgressTrack.classList.add("is-complete");
      preparationProgressFill.setAttribute("aria-valuenow", "100");
      preparationProgressFill.setAttribute("aria-valuetext", "Initial structure conversion completed");
      preparationProgressTitle.textContent = "Initial " + roleLabel + " conversion completed";
      preparationProgressDetail.textContent = "Output files are saved locally in this structure's separate preparation folder. Review the report and metadata.";
      preparationFeedback.textContent = "Initial " + roleLabel + " conversion completed. This is not full structure validation; inspect the outputs before docking.";
      preparationFeedback.dataset.state = "success";
      preparationTransferControl(role).textContent = "";
    } else {
      setPreparationActionStatus(preparationSubmitStatus(role), "Failed", "error");
      preparationProgressTrack.classList.add("is-stopped");
      preparationProgressFill.setAttribute("aria-valuetext", "Structure conversion failed");
      preparationProgressTitle.textContent = "Initial " + roleLabel + " conversion failed";
      preparationProgressDetail.textContent = job.error || "The local conversion failed. Inspect the diagnostic files if available.";
      preparationFeedback.textContent = job.error || "Conversion failed. Check the diagnostic files.";
      preparationFeedback.dataset.state = "error";
    }
    setPreparationBusy(false);
    scrollToPreparationResults(role);
  };

  const pollPreparation = async () => {
    if (!activePreparationId || !activePreparationRole || preparationPollBusy || !dockingSession) return;
    preparationPollBusy = true;
    const role = activePreparationRole;
    const preparationId = activePreparationId;
    try {
      const job = await fetchJobJson("/v1/preparations/" + preparationId);
      setPreparationJobUi(job, role);
      if (["completed", "failed"].includes(job.status)) {
        stopPreparationPolling();
        activePreparationId = null;
        activePreparationRole = null;
      } else {
        preparationPollTimer = window.setTimeout(pollPreparation, 1400);
      }
    } catch (error) {
      if (/preparation task was not found/i.test(error.message)) {
        stopPreparationPolling();
        forgetPreparationRecord(role);
        activePreparationId = null;
        activePreparationRole = null;
        stopPreparationClock(null, "Unavailable");
        preparationProgressPanel.hidden = false;
        preparationProgressTrack.classList.add("is-stopped");
        preparationProgressTitle.textContent = "Preparation session unavailable";
        preparationProgressDetail.textContent = "Dock was restarted and no longer has this task record. Files from completed runs remain in their separate local preparation folders, but this browser session can no longer download them.";
        setPreparationBusy(false);
      } else {
        preparationProgressDetail.textContent = error.message + " Retrying status check…";
        preparationPollTimer = window.setTimeout(pollPreparation, 3000);
      }
    } finally {
      preparationPollBusy = false;
    }
  };

  const restoreSavedPreparation = async origin => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem(PREPARATION_KEY) ||
        sessionStorage.getItem(SESSION_KEY + ".active-preparation.v1") ||
        "null"
      );
      if (!saved || saved.origin !== origin) return;

      const ids = {
        receptor: typeof saved.receptor === "string" ? saved.receptor : null,
        ligand: typeof saved.ligand === "string" ? saved.ligand : null
      };
      const legacyId = !ids.receptor && !ids.ligand &&
        /^[0-9a-f]{32}$/.test(saved.preparation_id || "")
        ? saved.preparation_id
        : null;

      if (legacyId) {
        const legacyJob = await fetchJobJson("/v1/preparations/" + legacyId);
        const role = legacyJob.structure_type === "receptor" ? "receptor" : "ligand";
        ids[role] = legacyId;
      }

      const restored = await Promise.all(
        ["receptor", "ligand"].filter(role => /^[0-9a-f]{32}$/.test(ids[role] || "")).map(async role => {
          try {
            const job = await fetchJobJson("/v1/preparations/" + ids[role]);
            preparationRecords[role] = {
              id: ids[role],
              status: job.status,
              files: Array.isArray(job.files) ? job.files.slice() : []
            };
            return { role, job };
          } catch {
            preparationRecords[role] = null;
            return null;
          }
        })
      );

      for (const item of restored.filter(Boolean)) {
        if (["completed", "failed"].includes(item.job.status)) {
          renderPreparationResult(item.job, item.role);
        }
      }
      updateMolecularViewerAvailability();
      scheduleMolecularViewerRefresh();

      const active = restored.find(item => item && ["queued", "running"].includes(item.job.status));
      savePreparationRecords();
      updateMolecularViewerAvailability();
      scheduleMolecularViewerRefresh();
      if (active) {
        activePreparationRole = active.role;
        activePreparationId = ids[active.role];
        setPreparationBusy(true);
        setPreparationJobUi(active.job, active.role);
        preparationPollTimer = window.setTimeout(pollPreparation, 800);
      }
    } catch { /* Browser session storage or an old task record may be unavailable. */ }
  };

  const submitPreparation = async (payload, structureType) => {
    if (!dockingSession || !preparationSupported) {
      preparationFeedback.textContent = "Connect BioToolsKit Dock 0.5.2 or newer to run initial structure conversion.";
      preparationFeedback.dataset.state = "error";
      return;
    }
    const role = payload.structure_type;
    if (role !== "receptor" && role !== "ligand") {
      preparationFeedback.textContent = "Unknown structure type.";
      preparationFeedback.dataset.state = "error";
      return;
    }
    setPreparationActionStatus(preparationSubmitStatus(role), "Preparing…", "working");
    preparationBusy = true;
    activePreparationRole = role;
    activePreparationId = null;
    positionPreparationProgress(role);
    setPreparationBusy(true);
    preparationProgressPanel.hidden = false;
    preparationProgressTrack.classList.remove("is-complete", "is-stopped", "is-queued");
    preparationProgressTrack.classList.add("is-queued");
    preparationProgressTitle.textContent = "Submitting initial " + structureType + " conversion…";
    preparationProgressDetail.textContent = "The selected structure is sent only to the paired Dock service on this computer.";
    stopPreparationClock(null, "Queued");
    preparationFeedback.textContent = "Converting " + structureType + " locally…";
    preparationFeedback.dataset.state = "";
    try {
      const response = await fetchJobJson("/v1/preparations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const job = response.preparation;
      if (!job || typeof job.preparation_id !== "string" || !/^[0-9a-f]{32}$/.test(job.preparation_id)) {
        throw new Error("The local Dock service did not return a valid preparation ID.");
      }
      preparationResultPanel(role).hidden = true;
      preparationCleanupControl(role).hidden = true;
      clearPreparationDownloads(role);
      preparationTransferControl(role).textContent = "";
      activePreparationId = job.preparation_id;
      preparationRecords[role] = {
        id: activePreparationId,
        status: job.status,
        files: Array.isArray(job.files) ? job.files.slice() : []
      };
      savePreparationRecords();
      setPreparationJobUi(job, role);
      if (!["completed", "failed"].includes(job.status)) {
        preparationPollTimer = window.setTimeout(pollPreparation, 800);
        preparationProgressPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        activePreparationId = null;
        activePreparationRole = null;
        scrollToPreparationResults(role);
      }
    } catch (error) {
      setPreparationActionStatus(preparationSubmitStatus(role), "Failed", "error");
      preparationBusy = false;
      activePreparationId = null;
      activePreparationRole = null;
      setPreparationBusy(false);
      preparationProgressPanel.hidden = true;
      preparationFeedback.textContent = error.message;
      preparationFeedback.dataset.state = "error";
    }
  };

  const getReceptorFormat = file => {
    const name = file?.name?.toLowerCase() || "";
    if (name.endsWith(".pdb")) return "pdb";
    if (name.endsWith(".cif")) return "cif";
    if (name.endsWith(".mmcif")) return "mmcif";
    throw new Error("Choose a PDB, CIF or mmCIF receptor structure.");
  };

  const currentReceptorModel = () => {
    if (!receptorInspection) return null;
    const number = Number(preparationReceptorModel.value);
    if (!Number.isInteger(number) || number < 1) return null;
    return receptorInspection.models.find(model => model.model_number === number) || null;
  };

  const renderRepairProposalDetails = preview => {
    preparationReceptorRepairDetails.replaceChildren();
    const groups = [
      {
        title: "Potential missing sequence positions",
        items: (preview.missing_residues || []).map(item =>
          "Chain " + (item.chain_id || "(blank)") + " · insertion index " +
          item.insertion_index + " · proposed residues " + (item.residue_names || []).join(" ")
        )
      },
      {
        title: "Missing heavy atoms",
        items: (preview.missing_heavy_atoms || []).map(item =>
          item.residue + " · atoms: " + (item.atom_names || []).join(", ")
        )
      },
      {
        title: "Missing terminal atoms",
        items: (preview.missing_terminal_atoms || []).map(item =>
          item.residue + " · atoms: " + (item.atom_names || []).join(", ")
        )
      },
      {
        title: "Suggested nonstandard-residue substitutions",
        items: (preview.nonstandard_residues || []).map(item =>
          item.residue + " → " + item.suggested_replacement
        )
      }
    ];
    let total = 0;
    groups.forEach(group => {
      if (!group.items.length) return;
      total += group.items.length;
      const section = document.createElement("section");
      section.className = "docking-guided-repair-group";
      const heading = document.createElement("strong");
      heading.textContent = group.title + " (" + group.items.length + ")";
      section.appendChild(heading);
      const list = document.createElement("ul");
      group.items.slice(0, 20).forEach(item => {
        const entry = document.createElement("li");
        entry.textContent = item;
        list.appendChild(entry);
      });
      if (group.items.length > 20) {
        const entry = document.createElement("li");
        entry.textContent = "…and " + (group.items.length - 20) + " more.";
        list.appendChild(entry);
      }
      section.appendChild(list);
      preparationReceptorRepairDetails.appendChild(section);
    });
    if (total === 0) {
      const note = document.createElement("p");
      note.textContent = "PDBFixer did not propose missing atoms, sequence gaps or nonstandard-residue substitutions for this selected model and chain set.";
      preparationReceptorRepairDetails.appendChild(note);
    }
    preparationReceptorRepairDetails.hidden = false;
  };

  const resetReceptorRepairReview = message => {
    receptorRepairReady = false;
    setPreparationActionStatus(preparationReceptorAssessStatus);
    setPreparationActionStatus(preparationReceptorSubmitStatus);
    preparationReceptorRepairDetails.replaceChildren();
    preparationReceptorRepairDetails.hidden = true;
    preparationReceptorRepairPreview.textContent = message || "Select a model and chains, then assess the repair proposals before starting preparation.";
    updatePreparationControls();
  };

  const resetReceptorPreparationInputs = () => {
    if (preparationBusy && activePreparationRole === "receptor") return;
    preparationReceptorForm.reset();
    preparationReceptorFile.value = "";
    preparationReceptorParser.value = "auto";
    preparationReceptorFilename.textContent = "No file selected";
    preparationReceptorFilename.classList.remove("has-file");
    preparationReceptorInspect.disabled = false;
    preparationReceptorInspect.textContent = "Inspect original structure";
    preparationReceptorAssessRepair.disabled = false;
    preparationReceptorAssessRepair.textContent = "Assess missing atoms and residues";
    preparationReceptorSubmit.textContent = "Prepare protein locally";
    preparationReceptorAltloc.disabled = false;
    const altlocPlaceholder = preparationReceptorAltloc.querySelector('option[value=""]');
    if (altlocPlaceholder) altlocPlaceholder.textContent = "Not present / choose later";
    receptorInspection = null;
    receptorRepairReady = false;
    preparationReceptorInspection.hidden = true;
    preparationReceptorSummary.textContent = "";
    preparationReceptorModel.replaceChildren();
    preparationReceptorChains.replaceChildren();
    preparationReceptorChains.disabled = true;
    preparationReceptorCompounds.replaceChildren();
    preparationReceptorRepairPreview.textContent = "Inspect the original structure before preparation.";
    preparationReceptorRepairDetails.replaceChildren();
    preparationReceptorRepairDetails.hidden = true;
    setPreparationActionStatus(preparationReceptorInspectStatus);
    setPreparationActionStatus(preparationReceptorAssessStatus);
    setPreparationActionStatus(
      preparationReceptorSubmitStatus,
      preparationRecords.receptor?.status === "completed" ? "Prepared" : ""
    );
    updatePreparationControls();
    preparationFeedback.textContent = "Receptor inputs reset. Previously prepared receptor outputs are kept.";
    preparationFeedback.dataset.state = "success";
  };

  preparationReceptorResetButton.addEventListener("click", resetReceptorPreparationInputs);

  const populateReceptorReviewChoices = report => {
    receptorInspection = report;
    preparationReceptorInspection.hidden = false;
    const summary = report.summary || {};
    preparationReceptorSummary.textContent =
      report.model_count + " coordinate model(s) · " +
      summary.polymer_residue_count + " polymer residues · " +
      summary.heavy_atom_count + " heavy atoms · " +
      summary.water_residue_count + " waters · " +
      summary.ion_residue_count + " ions/metals · " +
      summary.nonpolymer_compound_count + " other heterogens · " +
      summary.alternate_location_atom_count + " alternate-location atoms.";
    preparationReceptorModel.replaceChildren();
    const models = Array.isArray(report.models) ? report.models : [];
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = models.length
      ? "Choose a coordinate model"
      : "No coordinate models found";
    placeholder.disabled = true;
    placeholder.selected = true;
    preparationReceptorModel.appendChild(placeholder);
    models.forEach(model => {
      const option = document.createElement("option");
      option.value = String(model.model_number);
      option.textContent = "Model " + model.model_number +
        " · " + model.atom_count + " atoms · " + model.polymer_residue_count + " residues";
      preparationReceptorModel.appendChild(option);
    });
    preparationReceptorModel.value = "";
    preparationReceptorChains.replaceChildren();
    preparationReceptorChains.disabled = true;
    preparationReceptorCompounds.replaceChildren();
    resetReceptorRepairReview(
      models.length
        ? "Inventory complete. Select a coordinate model to populate its chains and components before assessing repairs."
        : "No coordinate models were found in this structure. Select a valid structure and inspect it again."
    );
  };

  const populateReceptorChainChoices = () => {
    const model = currentReceptorModel();
    preparationReceptorChains.replaceChildren();
    preparationReceptorCompounds.replaceChildren();
    if (!model) {
      preparationReceptorChains.disabled = true;
      resetReceptorRepairReview("Choose a coordinate model first.");
      return;
    }
    const modelChains = Array.isArray(model.chains) ? model.chains : [];
    preparationReceptorChains.disabled = modelChains.length === 0;
    modelChains.forEach(chain => {
      const option = document.createElement("option");
      option.value = chain.chain_id || "_";
      option.textContent = chain.chain_id ? "Chain " + chain.chain_id : "(blank chain)";
      option.selected = true;
      preparationReceptorChains.appendChild(option);
    });
    const compounds = (receptorInspection.nonpolymer_compounds || []).filter(
      item => item.model === model.model_number
    );
    if (compounds.length) {
      compounds.forEach(item => {
        const label = document.createElement("label");
        label.className = "docking-guided-component-item";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = (item.chain || "_") + ":" + item.residue_name + ":" + item.residue_id;
        input.dataset.receptorRemoveResidue = "true";
        const text = document.createElement("span");
        text.textContent = "Remove " + item.residue_name + " · chain " +
          (item.chain || "(blank)") + " · residue " + item.residue_id +
          " · " + item.atom_count + " atoms";
        label.appendChild(input);
        label.appendChild(text);
        preparationReceptorCompounds.appendChild(label);
      });
    } else {
      const note = document.createElement("small");
      note.textContent = "No other non-polymer compounds were detected in this model.";
      preparationReceptorCompounds.appendChild(note);
    }
    const altlocCount = Number(model.alternate_location_atom_count || 0);
    preparationReceptorAltloc.disabled = altlocCount === 0;
    preparationReceptorAltloc.value = "";
    if (altlocCount > 0) {
      preparationReceptorAltloc.querySelector('option[value=""]').textContent =
        "Choose an alternate-location policy";
    } else {
      preparationReceptorAltloc.querySelector('option[value=""]').textContent =
        "No alternate locations detected";
    }
    resetReceptorRepairReview(
      "Selected model " + model.model_number + " contains " + model.atom_count +
      " atoms across " + model.chain_count + " chain(s). Review the chain and component selections."
    );
  };

  const inspectReceptorInput = async () => {
    const file = preparationReceptorFile.files && preparationReceptorFile.files[0];
    if (!file || !file.size || file.size > FILE_LIMIT) {
      throw new Error("Choose a non-empty PDB/CIF/mmCIF file no larger than 8 MiB.");
    }
    const inputFormat = getReceptorFormat(file);
    const response = await fetchJobJson("/v1/structures/inspect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structure_type: "receptor",
        input_format: inputFormat,
        filename: file.name,
        file_base64: await fileToBase64(file),
        include_repair_preview: false
      })
    });
    const report = response.inspection || response;
    populateReceptorReviewChoices(report);
    return report;
  };

  const selectedReceptorChains = () => Array.from(
    preparationReceptorChains.selectedOptions,
    option => option.value
  );

  preparationReceptorFile.addEventListener("change", () => {
    const file = preparationReceptorFile.files && preparationReceptorFile.files[0];
    preparationReceptorFilename.textContent = file
      ? file.name + " · " + formatFileSize(file.size)
      : "No file selected";
    preparationReceptorFilename.classList.toggle("has-file", Boolean(file));
    setPreparationActionStatus(preparationReceptorInspectStatus);
    setPreparationActionStatus(preparationReceptorAssessStatus);
    setPreparationActionStatus(preparationReceptorSubmitStatus);
    receptorInspection = null;
    receptorRepairReady = false;
    preparationReceptorInspection.hidden = true;
    preparationReceptorModel.replaceChildren();
    preparationReceptorChains.replaceChildren();
    preparationReceptorChains.disabled = true;
    preparationReceptorCompounds.replaceChildren();
    resetReceptorRepairReview("Inspect the original structure before preparation.");
    updateMolecularViewerAvailability();
    scheduleMolecularViewerRefresh();
  });

  preparationReceptorInspect.addEventListener("click", async () => {
    setPreparationActionStatus(preparationReceptorInspectStatus, "Inspecting…", "working");
    preparationReceptorInspect.disabled = true;
    preparationReceptorInspect.textContent = "Inspecting structure…";
    preparationReceptorSummary.textContent = "Reading the original coordinates and building a structural inventory…";
    preparationReceptorInspection.hidden = false;
    try {
      const report = await inspectReceptorInput();
      const warnings = Array.isArray(report.warnings) ? report.warnings : [];
      if (warnings.length) {
        preparationReceptorSummary.textContent += " Warnings: " + warnings.join(" ");
      }
      setPreparationActionStatus(preparationReceptorInspectStatus, "Inspected");
    } catch (error) {
      setPreparationActionStatus(preparationReceptorInspectStatus, "Failed", "error");
      receptorInspection = null;
      preparationReceptorInspection.hidden = false;
      preparationReceptorSummary.textContent = error.message;
      resetReceptorRepairReview(error.message);
    } finally {
      preparationReceptorInspect.textContent = "Inspect original structure";
      updatePreparationControls();
    }
  });

  preparationReceptorModel.addEventListener("change", () => populateReceptorChainChoices());
  preparationReceptorChains.addEventListener("change", () => resetReceptorRepairReview(
    "Chain selection changed. Reassess missing atoms and residues for this chain set."
  ));
  preparationReceptorAltloc.addEventListener("change", () => resetReceptorRepairReview(
    "Alternate-location policy changed. Reassess the selected model before preparation."
  ));
  preparationReceptorKeepWaters.addEventListener("change", () => resetReceptorRepairReview(
    "Component-retention choices changed. Reassess the selected receptor before preparation."
  ));
  preparationReceptorKeepIons.addEventListener("change", () => resetReceptorRepairReview(
    "Component-retention choices changed. Reassess the selected receptor before preparation."
  ));
  preparationReceptorKeepCompounds.addEventListener("change", () => resetReceptorRepairReview(
    "Component-retention choices changed. Reassess the selected receptor before preparation."
  ));
  preparationReceptorCompounds.addEventListener("change", event => {
    if (event.target?.dataset?.receptorRemoveResidue === "true") {
      resetReceptorRepairReview("Individual component choices changed. Reassess the selected receptor before preparation.");
    }
  });

  preparationReceptorAssessRepair.addEventListener("click", async () => {
    const file = preparationReceptorFile.files && preparationReceptorFile.files[0];
    const model = currentReceptorModel();
    const chains = selectedReceptorChains();
    if (!file || !model) {
      preparationReceptorRepairPreview.textContent = "Choose and inspect an original structure, then select one coordinate model.";
      return;
    }
    if (!chains.length) {
      preparationReceptorRepairPreview.textContent = "Select at least one chain to assess.";
      return;
    }
    const altlocPolicy = Number(model.alternate_location_atom_count || 0) > 0
      ? preparationReceptorAltloc.value
      : null;
    if (Number(model.alternate_location_atom_count || 0) > 0 && !altlocPolicy) {
      preparationReceptorRepairPreview.textContent = "Choose an alternate-location policy before assessing repairs.";
      return;
    }
    setPreparationActionStatus(preparationReceptorAssessStatus, "Assessing…", "working");
    preparationReceptorAssessRepair.disabled = true;
    preparationReceptorAssessRepair.textContent = "Assessing repair options…";
    preparationReceptorRepairPreview.textContent = "PDBFixer is checking missing residues, atoms and nonstandard residues. No input coordinates are being changed.";
    try {
      const response = await fetchJobJson("/v1/structures/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          structure_type: "receptor",
          input_format: getReceptorFormat(file),
          filename: file.name,
          file_base64: await fileToBase64(file),
          include_repair_preview: true,
          model_number: model.model_number,
          chain_ids: chains,
          altloc_policy: altlocPolicy
        })
      });
      const report = response.inspection || response;
      receptorInspection = report;
      const preview = report.repair_preview || {};
      if (!preview.available) {
        preparationReceptorRepairDetails.replaceChildren();
        preparationReceptorRepairDetails.hidden = true;
        receptorRepairReady = false;
        setPreparationActionStatus(preparationReceptorAssessStatus, "Unavailable", "warning");
        preparationReceptorRepairPreview.textContent =
          preview.reason || "PDBFixer/OpenMM repair assessment is not available. " +
          (preview.setup_instructions || "Install the optional structure-preparation tools and restart Dock.");
      } else {
        const missingResidues = (preview.missing_residues || []).reduce(
          (sum, item) => sum + (item.residue_names || []).length, 0
        );
        const missingAtoms = (preview.missing_heavy_atoms || []).reduce(
          (sum, item) => sum + (item.atom_names || []).length, 0
        );
        const terminalAtoms = (preview.missing_terminal_atoms || []).reduce(
          (sum, item) => sum + (item.atom_names || []).length, 0
        );
        const nonstandard = (preview.nonstandard_residues || []).length;
        renderRepairProposalDetails(preview);
        receptorRepairReady = true;
        setPreparationActionStatus(preparationReceptorAssessStatus, "Assessed");
        preparationReceptorRepairPreview.textContent =
          "PDBFixer assessment complete · " + missingAtoms + " missing heavy atom(s) · " +
          terminalAtoms + " missing terminal atom(s) · " + missingResidues +
          " possible missing residue(s) · " + nonstandard +
          " nonstandard residue(s). Review the selected repair options below before continuing.";
        if (Array.isArray(report.warnings) && report.warnings.length) {
          preparationReceptorRepairPreview.textContent += " Inventory warnings: " + report.warnings.join(" ");
        }
      }
    } catch (error) {
      receptorRepairReady = false;
      setPreparationActionStatus(preparationReceptorAssessStatus, "Failed", "error");
      preparationReceptorRepairDetails.replaceChildren();
      preparationReceptorRepairDetails.hidden = true;
      preparationReceptorRepairPreview.textContent = error.message;
    } finally {
      preparationReceptorAssessRepair.textContent = "Assess missing atoms and residues";
      updatePreparationControls();
    }
  });

  const resetLigandReview = message => {
    setPreparationActionStatus(preparationLigandInspectStatus);
    setPreparationActionStatus(preparationLigandEnumerateStatus);
    setPreparationActionStatus(preparationLigandUseStateStatus);
    setPreparationActionStatus(preparationLigandSubmitStatus);
    ligandInspection = null;
    ligandInspectionReady = false;
    ligandStateCandidates = [];
    ligandChosenCandidateId = null;
    preparationLigandInspection.hidden = true;
    preparationLigandStateCandidates.hidden = true;
    preparationLigandStateOptions.replaceChildren();
    preparationLigandEnumerationStatus.textContent = "";
    preparationLigandUseState.disabled = true;
    preparationLigandSummary.textContent = message || "Inspect the original molecule before preparation.";
    updatePreparationControls();
  };

  const resetLigandPreparationInputs = () => {
    if (preparationBusy && activePreparationRole === "ligand") return;
    preparationLigandForm.reset();
    preparationLigandFile.value = "";
    preparationLigandFilename.textContent = "No file selected";
    preparationLigandFilename.classList.remove("has-file");
    preparationLigandMode.value = supportedLigandFileFormats.has("sdf") ? "sdf" : "smiles";
    updateLigandInputMode();
    preparationLigandFile.value = "";
    preparationLigandSmiles.value = "";
    preparationLigandName.value = "ligand";
    preparationLigandPHLow.value = "7.4";
    preparationLigandPHHigh.value = "7.4";
    preparationLigandSeed.value = "2026";
    preparationLigandChargeModel.value = "gasteiger";
    preparationLigandOptimize.checked = true;
    updateMolecularViewerAvailability();
    scheduleMolecularViewerRefresh();
    preparationLigandInspect.disabled = false;
    preparationLigandInspect.textContent = "Inspect ligand input";
    preparationLigandEnumerate.disabled = false;
    preparationLigandEnumerate.textContent = "Generate protomer / tautomer / stereochemistry candidates";
    resetLigandReview("Ligand inputs reset. Select an SDF or enter SMILES, then inspect the input.");
    setPreparationActionStatus(
      preparationLigandSubmitStatus,
      preparationRecords.ligand?.status === "completed" ? "Prepared" : ""
    );
    updatePreparationControls();
    preparationFeedback.textContent = "Ligand inputs reset. Previously prepared ligand outputs are kept.";
    preparationFeedback.dataset.state = "success";
  };

  preparationLigandResetButton.addEventListener("click", resetLigandPreparationInputs);

  const currentLigandInput = async () => {
    const mode = preparationLigandMode.value;
    if (mode !== "smiles") {
      if (!supportedLigandFileFormats.has(mode)) {
        throw new Error("The connected BioToolsKit Dock version does not support " + mode.toUpperCase() + " ligand files. Update Dock and reconnect.");
      }
      const file = preparationLigandFile.files && preparationLigandFile.files[0];
      const expectedSuffix = "." + mode;
      if (
        !file || !file.name.toLowerCase().endsWith(expectedSuffix) ||
        !file.size || file.size > FILE_LIMIT
      ) {
        throw new Error("Choose one non-empty " + mode.toUpperCase() + " ligand file no larger than 8 MiB.");
      }
      return {
        structure_type: "ligand",
        input_format: mode,
        filename: file.name,
        file_base64: await fileToBase64(file)
      };
    }
    const smiles = preparationLigandSmiles.value.trim();
    if (!smiles) throw new Error("Enter a SMILES string.");
    return {
      structure_type: "ligand",
      input_format: "smiles",
      filename: (preparationLigandName.value.trim() || "ligand"),
      smiles
    };
  };

  const renderLigandInventory = report => {
    setPreparationActionStatus(preparationLigandInspectStatus, "Inspected");
    ligandInspection = report;
    ligandInspectionReady = true;
    preparationLigandInspection.hidden = false;
    preparationLigandSummary.textContent =
      (report.molecular_formula || "Formula unavailable") + " · " +
      (report.atom_count ?? "—") + " total atoms · " +
      (report.heavy_atom_count ?? "—") + " heavy atoms · formal charge " +
      (report.formal_charge ?? "—") + " · " +
      (report.fragment_count ?? "—") + " fragment(s) · " +
      (report.stereocentre_count ?? "—") + " stereocentre(s), " +
      ((report.unspecified_stereocentre_atom_indices || []).length) + " unspecified · " +
      (report.has_3d_coordinates ? "3D coordinates present" : "3D coordinates absent");
    if (Array.isArray(report.warnings) && report.warnings.length) {
      preparationLigandSummary.textContent += " Warnings: " + report.warnings.join(" ");
    }
    preparationLigandStateCandidates.hidden = true;
    ligandStateCandidates = [];
    ligandChosenCandidateId = null;
    preparationLigandEnumerationStatus.textContent =
      ligandEnumerationSupported
        ? "Input chemical state and stereochemistry are preserved unless you explicitly select an enumerated candidate."
        : "MolScrub state enumeration is unavailable. The inspected input state can still be prepared as supplied.";
    updatePreparationControls();
  };

  preparationLigandFile.addEventListener("change", () => {
    const file = preparationLigandFile.files && preparationLigandFile.files[0];
    preparationLigandFilename.textContent = file
      ? file.name + " · " + formatFileSize(file.size)
      : "No file selected";
    preparationLigandFilename.classList.toggle("has-file", Boolean(file));
    resetLigandReview("Ligand file changed. Inspect the selected structure before preparing it.");
    updateMolecularViewerAvailability();
    scheduleMolecularViewerRefresh();
  });

  preparationLigandMode.addEventListener("change", () => {
    preparationLigandFile.value = "";
    preparationLigandFilename.textContent = "No file selected";
    preparationLigandFilename.classList.remove("has-file");
    updateLigandInputMode();
    resetLigandReview("Ligand input type changed. Select a matching file or enter SMILES, then inspect the input.");
    updateMolecularViewerAvailability();
    scheduleMolecularViewerRefresh();
  });
  updateLigandInputMode();

  preparationLigandSmiles.addEventListener("input", () => resetLigandReview(
    "SMILES input changed. Inspect the updated ligand before preparing it."
  ));
  preparationLigandName.addEventListener("input", () => resetLigandReview(
    "Ligand name changed. Inspect the current input before preparing it."
  ));

  preparationLigandInspect.addEventListener("click", async () => {
    setPreparationActionStatus(preparationLigandInspectStatus, "Inspecting…", "working");
    preparationLigandInspect.disabled = true;
    preparationLigandInspect.textContent = "Inspecting ligand…";
    preparationLigandInspection.hidden = false;
    preparationLigandSummary.textContent = "Checking chemical validity, fragments, formal charge, stereochemistry and 3D coordinates…";
    try {
      const input = await currentLigandInput();
      const response = await fetchJobJson("/v1/structures/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const report = response.inspection || response;
      renderLigandInventory(report);
    } catch (error) {
      setPreparationActionStatus(preparationLigandInspectStatus, "Failed", "error");
      ligandInspection = null;
      ligandInspectionReady = false;
      preparationLigandSummary.textContent = error.message;
      updatePreparationControls();
    } finally {
      preparationLigandInspect.textContent = "Inspect ligand input";
      updatePreparationControls();
    }
  });

  const applyLigandStateCandidate = (candidate, automatic = false) => {
    if (!candidate || !candidate.sdf_base64) return;
    ligandStateCandidates.forEach(item => {
      item.selected = item.candidate_id === candidate.candidate_id;
    });
    preparationLigandStateOptions.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.checked = radio.value === candidate.candidate_id;
    });
    ligandChosenCandidateId = candidate.candidate_id;
    preparationLigandUseState.disabled = true;
    setPreparationActionStatus(
      preparationLigandUseStateStatus,
      automatic ? "Auto-selected" : "Selected"
    );
    preparationLigandMode.value = "sdf";
    preparationLigandFile.value = "";
    updateLigandInputMode();
    preparationLigandFilename.textContent =
      "Selected generated MolScrub candidate · " + candidate.candidate_id;
    preparationLigandFilename.classList.add("has-file");
    preparationLigandEnumerationStatus.textContent = automatic
      ? "Only one chemical-state candidate was generated, so it has been selected automatically. The original uploaded molecule remains unchanged."
      : "Selected " + candidate.candidate_id + ". This generated state will be sent to Meeko; the original uploaded molecule remains unchanged.";
    preparationLigandSummary.textContent =
      candidate.molecular_formula + " · " + candidate.atom_count +
      " atoms · formal charge " + candidate.formal_charge +
      " · selected candidate " + candidate.candidate_id;
    ligandInspectionReady = true;
    updatePreparationControls();
  };

  preparationLigandEnumerate.addEventListener("click", async () => {
    if (!ligandEnumerationSupported) {
      setPreparationActionStatus(preparationLigandEnumerateStatus, "Unavailable", "warning");
      preparationLigandEnumerationStatus.textContent = "Install the optional structure-preparation tools to enable MolScrub enumeration.";
      return;
    }
    const phLow = Number(preparationLigandPHLow.value);
    const phHigh = Number(preparationLigandPHHigh.value);
    if (!Number.isFinite(phLow) || !Number.isFinite(phHigh) || phLow < 0 || phHigh > 14 || phLow > phHigh) {
      preparationLigandEnumerationStatus.textContent = "Enter a valid pH range where 0 ≤ low ≤ high ≤ 14.";
      return;
    }
    setPreparationActionStatus(preparationLigandEnumerateStatus, "Generating…", "working");
    preparationLigandEnumerate.disabled = true;
    preparationLigandEnumerate.textContent = "Generating chemical states…";
    preparationLigandEnumerationStatus.textContent = "MolScrub and RDKit are generating candidate protonation, tautomer and unspecified stereochemistry states. A single returned candidate will be selected automatically; multiple candidates require your choice.";
    try {
      const input = await currentLigandInput();
      const response = await fetchJobJson("/v1/structures/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          enumerate_states: true,
          ph_low: phLow,
          ph_high: phHigh,
          max_candidates: 12
        })
      });
      const report = response.inspection || response;
      renderLigandInventory(report);
      const enumeration = report.chemical_state_candidates || {};
      ligandStateCandidates = (enumeration.candidates || []).map(candidate => ({
        ...candidate,
        selected: false
      }));
      preparationLigandStateOptions.replaceChildren();
      ligandStateCandidates.forEach(candidate => {
        const label = document.createElement("label");
        label.className = "docking-guided-candidate";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "preparation-ligand-state";
        radio.value = candidate.candidate_id;
        radio.addEventListener("change", () => {
          ligandStateCandidates.forEach(item => { item.selected = item.candidate_id === radio.value; });
          preparationLigandUseState.disabled =
            !ligandStateCandidates.some(item => item.selected) ||
            ligandChosenCandidateId === radio.value;
        });
        const detail = document.createElement("span");
        const title = document.createElement("strong");
        title.textContent = candidate.candidate_id + " · " + candidate.molecular_formula +
          " · charge " + candidate.formal_charge +
          " · stereocentres " + candidate.stereocentre_count +
          " (" + candidate.unspecified_stereocentre_count + " unspecified)";
        const subtitle = document.createElement("small");
        subtitle.textContent = candidate.canonical_smiles;
        detail.appendChild(title);
        detail.appendChild(subtitle);
        label.appendChild(radio);
        label.appendChild(detail);
        preparationLigandStateOptions.appendChild(label);
      });
      preparationLigandStateCandidates.hidden = ligandStateCandidates.length === 0;
      if (ligandStateCandidates.length === 1) {
        applyLigandStateCandidate(ligandStateCandidates[0], true);
      } else {
        ligandChosenCandidateId = null;
        preparationLigandUseState.disabled = true;
      }
      setPreparationActionStatus(
        preparationLigandEnumerateStatus,
        (enumeration.candidate_count || 0) > 0 ? "Generated" : "No candidates",
        (enumeration.candidate_count || 0) > 0 ? "success" : "warning"
      );
      preparationLigandEnumerationStatus.textContent =
        ligandStateCandidates.length === 1
          ? "One candidate state was generated across pH " + phLow + "–" + phHigh +
            " and has been selected automatically."
          : (enumeration.candidate_count || 0) + " candidate state(s) generated across pH " +
            phLow + "–" + phHigh + (ligandStateCandidates.length > 1
              ? ". Select the state to prepare; none is selected automatically."
              : ". No candidate state is available, so the original input state remains selected.");
      if (enumeration.truncated) {
        preparationLigandEnumerationStatus.textContent += " The candidate list was capped at 12 states.";
      }
      ligandInspectionReady = true;
      updatePreparationControls();
    } catch (error) {
      setPreparationActionStatus(preparationLigandEnumerateStatus, "Failed", "error");
      preparationLigandEnumerationStatus.textContent = error.message;
    } finally {
      preparationLigandEnumerate.textContent = "Generate protomer / tautomer / stereochemistry candidates";
      updatePreparationControls();
    }
  });

  preparationLigandUseState.addEventListener("click", () => {
    const candidate = ligandStateCandidates.find(item => item.selected);
    applyLigandStateCandidate(candidate, false);
  });

  preparationReceptorForm.addEventListener("submit", async event => {
    event.preventDefault();
    const file = preparationReceptorFile.files && preparationReceptorFile.files[0];
    try {
      if (!file || !file.size || file.size > FILE_LIMIT) {
        throw new Error("Choose a non-empty PDB/CIF/mmCIF file no larger than 8 MiB.");
      }
      if (!receptorInspection) throw new Error("Inspect the original receptor before preparation.");
      if (!receptorRepairReady) throw new Error("Run the missing-atom and residue assessment before preparation.");
      const model = currentReceptorModel();
      if (!model) throw new Error("Select one coordinate model before preparation.");
      const chains = selectedReceptorChains();
      if (!chains.length) throw new Error("Select at least one chain.");
      const hasAltloc = Number(model.alternate_location_atom_count || 0) > 0;
      const altlocPolicy = hasAltloc ? preparationReceptorAltloc.value : null;
      if (hasAltloc && !altlocPolicy) throw new Error("Choose an alternate-location policy.");
      const pH = Number(preparationReceptorPH.value);
      if (!Number.isFinite(pH) || pH < 0 || pH > 14) throw new Error("Hydrogen placement pH must be between 0 and 14.");
      const removeResidues = Array.from(
        preparationReceptorCompounds.querySelectorAll('input[data-receptor-remove-residue="true"]:checked'),
        input => input.value
      );
      await submitPreparation({
        structure_type: "receptor",
        input_format: getReceptorFormat(file),
        filename: file.name,
        file_base64: await fileToBase64(file),
        parser: preparationReceptorParser.value,
        model_number: model.model_number,
        chain_ids: chains,
        altloc_policy: altlocPolicy,
        keep_waters: preparationReceptorKeepWaters.checked,
        keep_ions: preparationReceptorKeepIons.checked,
        keep_other_heterogens: preparationReceptorKeepCompounds.checked,
        remove_residues: removeResidues,
        add_missing_heavy_atoms: preparationReceptorAddAtoms.checked,
        repair_missing_residues: preparationReceptorAddLoops.checked,
        replace_nonstandard_residues: preparationReceptorReplaceNonstandard.checked,
        add_hydrogens: preparationReceptorAddHydrogens.checked,
        pH,
        template_overrides: preparationReceptorTemplates.value.trim()
      }, "protein receptor");
    } catch (error) {
      preparationFeedback.textContent = error.message;
      preparationFeedback.dataset.state = "error";
    }
  });

  preparationLigandForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!ligandInspectionReady) {
      preparationFeedback.textContent = "Inspect the original ligand or select an enumerated chemical state before preparation.";
      preparationFeedback.dataset.state = "error";
      return;
    }
    const seed = Number(preparationLigandSeed.value);
    if (!Number.isSafeInteger(seed) || seed < 1 || seed > 2147483647) {
      preparationFeedback.textContent = "Conformer seed must be a whole number from 1 to 2147483647.";
      preparationFeedback.dataset.state = "error";
      return;
    }
    const optimize = preparationLigandOptimize.checked;
    const chargeModel = preparationLigandChargeModel.value;
    try {
      if (ligandChosenCandidateId) {
        const candidate = ligandStateCandidates.find(item => item.candidate_id === ligandChosenCandidateId);
        if (!candidate?.sdf_base64) throw new Error("The selected chemical-state candidate is no longer available. Re-enumerate the ligand states.");
        await submitPreparation({
          structure_type: "ligand",
          input_format: "sdf",
          file_base64: candidate.sdf_base64,
          seed,
          optimize,
          charge_model: chargeModel
        }, "ligand");
      } else if (preparationLigandMode.value !== "smiles") {
        const mode = preparationLigandMode.value;
        const file = preparationLigandFile.files && preparationLigandFile.files[0];
        const expectedSuffix = "." + mode;
        if (!supportedLigandFileFormats.has(mode)) {
          throw new Error("The connected BioToolsKit Dock version does not support " + mode.toUpperCase() + " ligand files. Update Dock and reconnect.");
        }
        if (
          !file || !file.name.toLowerCase().endsWith(expectedSuffix) ||
          !file.size || file.size > FILE_LIMIT
        ) {
          throw new Error("Choose one non-empty " + mode.toUpperCase() + " ligand file no larger than 8 MiB.");
        }
        await submitPreparation({
          structure_type: "ligand",
          input_format: mode,
          filename: file.name,
          file_base64: await fileToBase64(file),
          seed,
          optimize,
          charge_model: chargeModel
        }, "ligand");
      } else {
        const smiles = preparationLigandSmiles.value.trim();
        const name = preparationLigandName.value.trim() || "ligand";
        if (!smiles) throw new Error("Enter a SMILES string.");
        await submitPreparation({
          structure_type: "ligand",
          input_format: "smiles",
          smiles,
          name,
          seed,
          optimize,
          charge_model: chargeModel
        }, "ligand");
      }
    } catch (error) {
      preparationFeedback.textContent = error.message;
      preparationFeedback.dataset.state = "error";
    }
  });

  const cleanupPreparation = async role => {
    const record = preparationRecords[role];
    const button = preparationCleanupControl(role);
    if (!record?.id || !dockingSession) return;
    button.disabled = true;
    try {
      await fetchJobJson("/v1/preparations/" + record.id + "/cleanup", { method: "POST" });
      if (activePreparationId === record.id) {
        stopPreparationPolling();
        stopPreparationClock(null, "00:00");
        activePreparationId = null;
        activePreparationRole = null;
        setPreparationBusy(false);
      }
      forgetPreparationRecord(role);
      preparedMolecularTextCache.clear();
      clearPreparationDownloads(role);
      preparationResultPanel(role).hidden = true;
      updateMolecularViewerAvailability();
      scheduleMolecularViewerRefresh();
      preparationTransferControl(role).textContent = "";
      if (!preparationRecords.receptor && !preparationRecords.ligand && !preparationBusy) {
        preparationProgressPanel.hidden = true;
      }
      updateMolecularViewerAvailability();
      scheduleMolecularViewerRefresh();
      preparationFeedback.textContent =
        (role === "receptor" ? "Protein" : "Ligand") +
        " outputs were deleted. The other structure's files were left untouched.";
      preparationFeedback.dataset.state = "success";
    } catch (error) {
      preparationFeedback.textContent = error.message;
      preparationFeedback.dataset.state = "error";
    } finally {
      button.disabled = false;
    }
  };

  preparationReceptorCleanupButton.addEventListener("click", () => cleanupPreparation("receptor"));
  preparationLigandCleanupButton.addEventListener("click", () => cleanupPreparation("ligand"));

  const POCKET_FILE_LIMIT = 12 * 1024 * 1024;
  const POCKET_ARTIFACTS = new Set(["pockets.csv", "points.csv", "residues.csv", "run.log"]);

  const savePocketPredictionId = pocketId => {
    activePocketPredictionId = pocketId;
    try {
      sessionStorage.setItem(
        POCKET_KEY,
        JSON.stringify({ origin: dockingSession.origin, pocket_prediction_id: pocketId })
      );
    } catch { /* The current page can still monitor the local task. */ }
  };

  const forgetPocketPredictionId = () => {
    activePocketPredictionId = null;
    try { sessionStorage.removeItem(POCKET_KEY); } catch { /* Storage is optional. */ }
  };

  const stopPocketPolling = () => {
    if (pocketPollTimer !== null) {
      window.clearTimeout(pocketPollTimer);
      pocketPollTimer = null;
    }
  };

  const stopPocketClock = (seconds = null, fallback = "00:00") => {
    if (pocketClockTimer !== null) {
      window.clearInterval(pocketClockTimer);
      pocketClockTimer = null;
    }
    pocketStartedAtMs = null;
    pocketProgressElapsed.textContent = seconds === null ? fallback : formatElapsed(seconds);
  };

  const updatePocketClock = () => {
    if (!Number.isFinite(pocketStartedAtMs)) return;
    pocketProgressElapsed.textContent = formatElapsed(
      Math.max(0, Math.floor((Date.now() - pocketStartedAtMs) / 1000))
    );
  };

  const startPocketClock = startedAt => {
    const parsed = Date.parse(startedAt || "");
    pocketStartedAtMs = Number.isFinite(parsed) ? parsed : Date.now();
    updatePocketClock();
    if (pocketClockTimer !== null) window.clearInterval(pocketClockTimer);
    pocketClockTimer = window.setInterval(updatePocketClock, 1000);
  };

  const setPocketBusy = busy => {
    pocketBusy = busy;
    pocketJobInProgress = busy;
    pocketSubmitButton.textContent = busy ? "Pocket prediction active…" : "Predict binding pockets locally";
    setFormDisabled(busy || preparationBusy || dockingJobInProgress);
    updatePreparationControls();
    updatePocketControls();
  };

  const clearPocketDownloads = () => {
    pocketDownloadUrls.forEach(url => URL.revokeObjectURL(url));
    pocketDownloadUrls = [];
    pocketDownloadList.replaceChildren();
  };

  const fetchPocketFile = async filename => {
    if (!POCKET_ARTIFACTS.has(filename) || !activePocketPredictionId || !dockingSession) {
      throw new Error("That pocket-prediction file is not available.");
    }
    const response = await fetch(
      dockingSession.origin + "/v1/pockets/" + activePocketPredictionId +
        "/files/" + encodeURIComponent(filename),
      {
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        headers: { Authorization: "Bearer " + dockingSession.token }
      }
    );
    if (!response.ok) {
      let message = "Could not retrieve " + filename + ".";
      try {
        const payload = await response.json();
        if (payload && payload.message) message = payload.message;
      } catch { /* Keep the generic error. */ }
      throw new Error(message);
    }
    return response.blob();
  };

  const downloadPocketFile = async (filename, button) => {
    button.disabled = true;
    button.textContent = "Preparing…";
    try {
      const blob = await fetchPocketFile(filename);
      const url = URL.createObjectURL(blob);
      pocketDownloadUrls.push(url);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => {
        URL.revokeObjectURL(url);
        pocketDownloadUrls = pocketDownloadUrls.filter(item => item !== url);
      }, 60000);
      button.textContent = "Download again";
    } catch (error) {
      pocketFeedback.textContent = error.message;
      pocketFeedback.dataset.state = "error";
      button.textContent = "Retry download";
    } finally {
      button.disabled = false;
    }
  };

  const showPocketDownloads = files => {
    clearPocketDownloads();
    const names = Array.isArray(files) ? files.filter(name => POCKET_ARTIFACTS.has(name)) : [];
    names.forEach(filename => {
      const row = document.createElement("div");
      row.className = "docking-download-row";
      row.setAttribute("role", "listitem");
      const info = document.createElement("div");
      info.className = "docking-download-info";
      const name = document.createElement("strong");
      name.className = "docking-download-filename";
      name.textContent = filename;
      const description = document.createElement("small");
      description.className = "docking-download-filetype";
      description.textContent = filename === "pockets.csv"
        ? "Ranked pockets, scores and residue identifiers"
        : filename === "points.csv"
          ? "Pocket surface-point coordinates used for box calculation"
          : filename === "residues.csv"
            ? "P2Rank residue-level output"
            : "P2Rank execution log";
      info.appendChild(name);
      info.appendChild(description);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "docking-download-action";
      button.textContent = "Download";
      button.addEventListener("click", () => downloadPocketFile(filename, button));
      row.appendChild(info);
      row.appendChild(button);
      pocketDownloadList.appendChild(row);
    });
  };

  const applyPocketBox = (box, pocketName) => {
    if (!box || box.valid_for_vina !== true) {
      throw new Error("This pocket does not have a search box that fits the current Vina limits.");
    }
    const values = {
      "docking-center-x": box.center_x,
      "docking-center-y": box.center_y,
      "docking-center-z": box.center_z,
      "docking-size-x": box.size_x,
      "docking-size-y": box.size_y,
      "docking-size-z": box.size_z
    };
    Object.entries(values).forEach(([id, value]) => {
      const input = $(id);
      const numeric = Number(value);
      input.value = Math.abs(numeric) < 0.0005
        ? "0"
        : numeric.toFixed(3).replace(/\.?0+$/, "");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    $("docking-workflow").scrollIntoView({ behavior: "smooth", block: "start" });
    setDockingFeedback(
      "Search box for " + pocketName + " applied. Confirm the receptor, ligand and box dimensions before running Vina.",
      "success"
    );
  };

  const showPocketResults = pockets => {
    pocketResultsList.replaceChildren();
    const rows = Array.isArray(pockets) ? pockets : [];
    rows.forEach(pocket => {
      const card = document.createElement("article");
      card.className = "docking-pocket-result-card";
      card.setAttribute("role", "listitem");

      const head = document.createElement("div");
      head.className = "docking-pocket-result-head";
      const title = document.createElement("div");
      const name = document.createElement("h5");
      name.textContent = "Pocket " + pocket.rank + " · " + (pocket.name || "predicted site");
      const score = document.createElement("small");
      score.textContent = "P2Rank score: " +
        (pocket.score !== null && pocket.score !== undefined && Number.isFinite(Number(pocket.score))
          ? Number(pocket.score).toFixed(3)
          : "not reported");
      title.appendChild(name);
      title.appendChild(score);
      const badge = document.createElement("span");
      badge.className = "docking-pocket-rank-badge";
      const probability = Number(pocket.probability);
      badge.textContent = pocket.probability !== null && pocket.probability !== undefined &&
        Number.isFinite(probability)
        ? Math.round(probability * 100) + "% probability"
        : "Probability n/a";
      head.appendChild(title);
      head.appendChild(badge);
      card.appendChild(head);

      const residues = document.createElement("p");
      residues.className = "docking-pocket-residues";
      const residueList = Array.isArray(pocket.residues) ? pocket.residues : [];
      residues.textContent = "Nearby residues: " +
        (residueList.length ? residueList.slice(0, 14).join(", ") : "not reported") +
        (residueList.length > 14 ? " …" : "");
      card.appendChild(residues);

      const box = pocket.box;
      if (box) {
        const dimensions = document.createElement("div");
        dimensions.className = "docking-pocket-box-summary";
        dimensions.textContent =
          "Suggested Vina box: " +
          [box.size_x, box.size_y, box.size_z].map(value => Number(value).toFixed(1)).join(" × ") +
          " Å · Center " +
          [box.center_x, box.center_y, box.center_z].map(value => Number(value).toFixed(2)).join(", ");
        card.appendChild(dimensions);

        const margin = document.createElement("small");
        margin.className = "docking-pocket-margin";
        margin.textContent = "Box margin: " + Number(box.margin_angstrom).toFixed(1) + " Å" +
          (box.margin_source === "half_ligand_longest_dimension"
            ? " (ligand-aware)"
            : " (user default)");
        card.appendChild(margin);

        if (box.valid_for_vina === true) {
          const apply = document.createElement("button");
          apply.type = "button";
          apply.className = "button button-primary docking-pocket-apply";
          apply.textContent = "Use This Box";
          apply.addEventListener("click", () => {
            try {
              applyPocketBox(box, "Pocket " + pocket.rank);
            } catch (error) {
              pocketFeedback.textContent = error.message;
              pocketFeedback.dataset.state = "error";
            }
          });
          card.appendChild(apply);
        } else {
          const warning = document.createElement("p");
          warning.className = "docking-pocket-box-warning";
          warning.textContent = box.reason || "This search box is outside the current Vina size limits.";
          card.appendChild(warning);
        }
      } else {
        const warning = document.createElement("p");
        warning.className = "docking-pocket-box-warning";
        warning.textContent = "P2Rank did not export surface points for this pocket, so a Vina box could not be derived.";
        card.appendChild(warning);
      }
      pocketResultsList.appendChild(card);
    });
    if (!rows.length) {
      const empty = document.createElement("p");
      empty.className = "docking-pocket-empty";
      empty.textContent = "P2Rank did not return any candidate pockets for this structure.";
      pocketResultsList.appendChild(empty);
    }
  };

  const setPocketJobUi = job => {
    pocketProgressPanel.hidden = false;
    pocketProgressTrack.classList.remove("is-queued", "is-complete", "is-stopped");
    pocketProgressFill.removeAttribute("aria-valuenow");
    if (job.status === "queued") {
      stopPocketClock(null, "Queued");
      pocketProgressTrack.classList.add("is-queued");
      pocketProgressTitle.textContent = "Pocket prediction queued";
      pocketProgressDetail.textContent = "Waiting for the local P2Rank worker.";
      setPocketBusy(true);
      return;
    }
    if (job.status === "running") {
      pocketProgressTitle.textContent = "Predicting and ranking binding pockets";
      pocketProgressDetail.textContent =
        "P2Rank is analysing the protein locally. The elapsed timer reports real time; no estimated percentage is shown.";
      startPocketClock(job.started_at);
      pocketProgressFill.setAttribute("aria-valuetext", "Local pocket prediction is running.");
      setPocketBusy(true);
      return;
    }

    stopPocketClock(job.elapsed_seconds);
    setPocketBusy(false);
    if (job.status === "completed") {
      pocketProgressTrack.classList.add("is-complete");
      pocketProgressFill.setAttribute("aria-valuenow", "100");
      pocketProgressFill.setAttribute("aria-valuetext", "Pocket prediction completed");
      pocketProgressTitle.textContent = "Pocket prediction completed";
      pocketProgressDetail.textContent =
        (Array.isArray(job.pockets) ? job.pockets.length : 0) +
        " candidate pockets were ranked. Review the residues and suggested boxes before docking.";
      pocketResultsPanel.hidden = false;
      pocketResultsTitle.textContent = "Ranked binding pockets";
      showPocketResults(job.pockets);
      showPocketDownloads(job.files);
      pocketFeedback.textContent =
        "P2Rank completed locally. Pocket probability is not a docking affinity; inspect the predicted residues and structural context.";
      pocketFeedback.dataset.state = "success";
    } else {
      pocketProgressTrack.classList.add("is-stopped");
      pocketProgressFill.setAttribute("aria-valuetext", "Pocket prediction failed");
      pocketProgressTitle.textContent = "Pocket prediction failed";
      pocketProgressDetail.textContent = job.error || "P2Rank failed. Inspect the execution log if available.";
      pocketResultsPanel.hidden = !Array.isArray(job.files) || job.files.length === 0;
      pocketResultsTitle.textContent = "Pocket prediction diagnostics";
      pocketResultsList.replaceChildren();
      showPocketDownloads(job.files);
      pocketFeedback.textContent = job.error || "P2Rank failed. Check the diagnostic log.";
      pocketFeedback.dataset.state = "error";
    }
  };

  const pollPocketPrediction = async () => {
    if (!activePocketPredictionId || pocketPollBusy || !dockingSession) return;
    pocketPollBusy = true;
    try {
      const job = await fetchJobJson("/v1/pockets/" + activePocketPredictionId);
      setPocketJobUi(job);
      if (["completed", "failed"].includes(job.status)) {
        stopPocketPolling();
      } else {
        pocketPollTimer = window.setTimeout(pollPocketPrediction, 1600);
      }
    } catch (error) {
      if (/pocket-prediction task was not found|pocket prediction task was not found/i.test(error.message)) {
        stopPocketPolling();
        forgetPocketPredictionId();
        stopPocketClock(null, "Unavailable");
        pocketProgressPanel.hidden = false;
        pocketProgressTrack.classList.add("is-stopped");
        pocketProgressTitle.textContent = "Pocket prediction record unavailable";
        pocketProgressDetail.textContent =
          "Dock was restarted and no longer has this in-memory task record. Existing local pocket files may still be in the BioToolsKit jobs folder.";
        setPocketBusy(false);
      } else {
        pocketProgressDetail.textContent = error.message + " Retrying status check…";
        pocketPollTimer = window.setTimeout(pollPocketPrediction, 3000);
      }
    } finally {
      pocketPollBusy = false;
    }
  };

  const restoreSavedPocketPrediction = origin => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(POCKET_KEY) || "null");
      if (!saved || saved.origin !== origin ||
        !/^[0-9a-f]{32}$/.test(saved.pocket_prediction_id || "")) return;
      activePocketPredictionId = saved.pocket_prediction_id;
      setPocketBusy(true);
      pocketProgressPanel.hidden = false;
      pocketProgressTitle.textContent = "Restoring previous pocket prediction…";
      pocketProgressDetail.textContent = "Checking the saved local P2Rank task.";
      pollPocketPrediction();
    } catch { /* Browser session storage is optional. */ }
  };

  const submitPocketPrediction = async payload => {
    if (!dockingSession || !pocketSupported) {
      pocketFeedback.textContent = "Connect BioToolsKit Dock 0.5.2 or newer and install P2Rank before predicting pockets.";
      pocketFeedback.dataset.state = "error";
      return;
    }
    setPocketBusy(true);
    pocketResultsPanel.hidden = true;
    pocketProgressPanel.hidden = false;
    pocketProgressTrack.classList.remove("is-complete", "is-stopped", "is-queued");
    pocketProgressTrack.classList.add("is-queued");
    pocketProgressTitle.textContent = "Submitting local pocket prediction…";
    pocketProgressDetail.textContent = "The selected protein and optional prepared ligand are sent only to your paired local Dock service.";
    stopPocketClock(null, "Queued");
    clearPocketDownloads();
    pocketResultsList.replaceChildren();
    pocketFeedback.textContent = "Submitting protein to local P2Rank…";
    pocketFeedback.dataset.state = "";
    try {
      const response = await fetchJobJson("/v1/pockets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const job = response.pocket_prediction;
      if (!job || typeof job.pocket_prediction_id !== "string" ||
        !/^[0-9a-f]{32}$/.test(job.pocket_prediction_id)) {
        throw new Error("The local Dock service did not return a valid pocket-prediction ID.");
      }
      activePocketPredictionId = job.pocket_prediction_id;
      savePocketPredictionId(activePocketPredictionId);
      setPocketJobUi(job);
      if (!["completed", "failed"].includes(job.status)) {
        pocketPollTimer = window.setTimeout(pollPocketPrediction, 900);
      }
      pocketProgressPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (error) {
      setPocketBusy(false);
      pocketProgressPanel.hidden = true;
      pocketFeedback.textContent = error.message;
      pocketFeedback.dataset.state = "error";
    }
  };

  const updatePocketLigandNote = () => {
    const ligand = $("docking-ligand-file").files && $("docking-ligand-file").files[0];
    const validLigand = Boolean(
      ligand && ligand.name.toLowerCase().endsWith(".pdbqt") &&
      ligand.size > 0 && ligand.size <= FILE_LIMIT
    );
    pocketUseDockingLigand.disabled = !validLigand;
    if (!validLigand) pocketUseDockingLigand.checked = false;
    pocketLigandNote.textContent = validLigand
      ? "A prepared ligand is selected in the Docking Workflow. Its longest coordinate dimension will set a ligand-aware minimum margin."
      : "Select a prepared ligand PDBQT in the Docking Workflow to use a ligand-aware margin. Without one, the default margin above is used.";
  };

  const resetPocketInputs = () => {
    if (pocketBusy || pocketJobInProgress) return;
    pocketForm.reset();
    pocketProteinFile.value = "";
    pocketProteinFilename.textContent = "No file selected";
    pocketProteinFilename.classList.remove("has-file");
    pocketProfile.value = "default";
    pocketChains.value = "";
    pocketMaxPockets.value = "12";
    pocketMargin.value = "6";
    pocketUseDockingLigand.checked = true;
    updatePocketLigandNote();
    pocketFeedback.textContent = "P2Rank inputs reset. Previously generated pocket results are kept.";
    pocketFeedback.dataset.state = "success";
  };

  pocketResetButton.addEventListener("click", resetPocketInputs);

  pocketProteinFile.addEventListener("change", () => {
    const file = pocketProteinFile.files && pocketProteinFile.files[0];
    pocketProteinFilename.textContent = file
      ? file.name + " · " + formatFileSize(file.size)
      : "No file selected";
    pocketProteinFilename.classList.toggle("has-file", Boolean(file));
  });

  pocketUsePreparationProtein.addEventListener("click", () => {
    const source = preparationReceptorFile.files && preparationReceptorFile.files[0];
    if (!source) {
      pocketFeedback.textContent = "Choose a protein PDB in Step A first.";
      pocketFeedback.dataset.state = "error";
      return;
    }
    const transfer = new DataTransfer();
    transfer.items.add(source);
    pocketProteinFile.files = transfer.files;
    pocketProteinFile.dispatchEvent(new Event("change", { bubbles: true }));
    pocketFeedback.textContent = "The original PDB selected in Protein Preparation is ready for pocket prediction.";
    pocketFeedback.dataset.state = "success";
  });

  $("docking-ligand-file").addEventListener("change", updatePocketLigandNote);
  updatePocketLigandNote();

  pocketForm.addEventListener("submit", async event => {
    event.preventDefault();
    const file = pocketProteinFile.files && pocketProteinFile.files[0];
    if (!file || !file.size || file.size > POCKET_FILE_LIMIT) {
      pocketFeedback.textContent = "Choose a non-empty PDB or mmCIF file no larger than 12 MiB.";
      pocketFeedback.dataset.state = "error";
      return;
    }
    const suffix = file.name.toLowerCase().split(".").pop();
    if (!["pdb", "cif"].includes(suffix)) {
      pocketFeedback.textContent = "Pocket prediction accepts PDB or mmCIF files only.";
      pocketFeedback.dataset.state = "error";
      return;
    }
    const maxPockets = Number(pocketMaxPockets.value);
    if (!Number.isSafeInteger(maxPockets) || maxPockets < 1 || maxPockets > 25) {
      pocketFeedback.textContent = "Maximum pockets must be a whole number from 1 to 25.";
      pocketFeedback.dataset.state = "error";
      return;
    }
    const margin = Number(pocketMargin.value);
    if (!Number.isFinite(margin) || margin < 2 || margin > 15) {
      pocketFeedback.textContent = "Search-box margin must be between 2 and 15 Å.";
      pocketFeedback.dataset.state = "error";
      return;
    }
    try {
      const payload = {
        input_format: suffix === "cif" ? "cif" : "pdb",
        file_base64: await fileToBase64(file),
        profile: pocketProfile.value,
        chains: pocketChains.value.trim() || null,
        max_pockets: maxPockets,
        margin
      };
      const ligand = $("docking-ligand-file").files && $("docking-ligand-file").files[0];
      if (pocketUseDockingLigand.checked && ligand) {
        if (!ligand.name.toLowerCase().endsWith(".pdbqt") ||
          !ligand.size || ligand.size > FILE_LIMIT) {
          throw new Error("The selected docking ligand must be a PDBQT file no larger than 8 MiB.");
        }
        payload.ligand_pdbqt_base64 = await fileToBase64(ligand);
      }
      await submitPocketPrediction(payload);
    } catch (error) {
      pocketFeedback.textContent = error.message;
      pocketFeedback.dataset.state = "error";
    }
  });

  pocketCleanupButton.addEventListener("click", async () => {
    if (!activePocketPredictionId || !dockingSession) return;
    pocketCleanupButton.disabled = true;
    try {
      await fetchJobJson(
        "/v1/pockets/" + activePocketPredictionId + "/cleanup",
        { method: "POST" }
      );
      stopPocketPolling();
      stopPocketClock(null, "00:00");
      forgetPocketPredictionId();
      clearPocketDownloads();
      pocketResultsPanel.hidden = true;
      pocketProgressPanel.hidden = true;
      pocketFeedback.textContent = "Local pocket-prediction files were deleted. You can run another prediction.";
      pocketFeedback.dataset.state = "success";
    } catch (error) {
      pocketFeedback.textContent = error.message;
      pocketFeedback.dataset.state = "error";
    } finally {
      pocketCleanupButton.disabled = false;
    }
  });

  const numericValue = id => {
    const field = $(id);
    const value = Number(field.value);
    if (!Number.isFinite(value)) {
      throw new Error((field.labels && field.labels[0] ? field.labels[0].textContent.trim() : id) + " must be a finite number.");
    }
    return value;
  };

  const readPdbqtCoordinateGeometry = async receptorFile => {
    const content = await receptorFile.text();
    const minimum = [Infinity, Infinity, Infinity];
    const maximum = [-Infinity, -Infinity, -Infinity];
    let atomCount = 0;

    for (const [index, line] of content.split(/\r?\n/).entries()) {
      if (!line.startsWith("ATOM  ") && !line.startsWith("HETATM")) continue;
      if (line.length < 54) {
        throw new Error("The receptor PDBQT contains an atom record with incomplete coordinate fields.");
      }
      const coordinates = [[30, 38], [38, 46], [46, 54]].map(([start, end]) => {
        const field = line.slice(start, end).trim();
        return field ? Number(field) : NaN;
      });
      if (!coordinates.every(Number.isFinite)) {
        throw new Error("The receptor PDBQT contains invalid or non-finite atom coordinates (line " + (index + 1) + ").");
      }
      coordinates.forEach((value, axis) => {
        minimum[axis] = Math.min(minimum[axis], value);
        maximum[axis] = Math.max(maximum[axis], value);
      });
      atomCount += 1;
    }

    if (!atomCount) {
      throw new Error("The receptor PDBQT contains no usable atom coordinates.");
    }
    return { minimum, maximum, atomCount };
  };

  const ensureDockingReceptorGeometry = async receptorFile => {
    if (dockingReceptorGeometryFile === receptorFile && dockingReceptorGeometry) {
      return dockingReceptorGeometry;
    }
    if (dockingReceptorGeometryFile === receptorFile && dockingReceptorGeometryPromise) {
      return dockingReceptorGeometryPromise;
    }

    dockingReceptorGeometryFile = receptorFile;
    dockingReceptorGeometry = null;
    const pending = readPdbqtCoordinateGeometry(receptorFile);
    dockingReceptorGeometryPromise = pending;
    try {
      const geometry = await pending;
      if (dockingReceptorGeometryFile === receptorFile) dockingReceptorGeometry = geometry;
      return geometry;
    } finally {
      if (dockingReceptorGeometryPromise === pending) dockingReceptorGeometryPromise = null;
    }
  };

  const molecularFileFormat = filename => {
    const name = String(filename || "").toLowerCase();
    if (name.endsWith(".pdbqt")) return "pdbqt";
    if (name.endsWith(".pdb")) return "pdb";
    if (name.endsWith(".cif") || name.endsWith(".mmcif")) return "cif";
    if (name.endsWith(".sdf") || name.endsWith(".mol")) return "sdf";
    if (name.endsWith(".mol2")) return "mol2";
    throw new Error("Unsupported molecular structure format: " + (filename || "unknown file"));
  };

  const getInputStructureFile = (input, role) => {
    if (input === preparationLigandFile && role === "ligand" && preparationLigandMode.value === "smiles") return null;
    return input.files && input.files[0] ? input.files[0] : null;
  };

  const hasPreparedMolecularFile = role => {
    const record = preparationRecords[role];
    if (!record || record.status !== "completed" || !Array.isArray(record.files)) return false;
    return role === "receptor"
      ? record.files.includes("prepared_receptor.pdbqt")
      : record.files.includes("prepared_ligand.normalized.sdf") ||
        record.files.includes("prepared_ligand.pdbqt");
  };

  const updateMolecularViewerAvailability = () => {
    const originalReceptor = getInputStructureFile(preparationReceptorFile, "receptor");
    const originalLigand = getInputStructureFile(preparationLigandFile, "ligand");
    const dockingReceptor = getInputStructureFile($("docking-receptor-file"), "receptor");
    const dockingLigand = getInputStructureFile($("docking-ligand-file"), "ligand");
    const available = {
      "original-receptor": Boolean(originalReceptor),
      "original-ligand": Boolean(originalLigand),
      "original-complex": Boolean(originalReceptor && originalLigand),
      "reference-pdb": Boolean(molecularViewerReferencePdb.files && molecularViewerReferencePdb.files[0]),
      "prepared-receptor": hasPreparedMolecularFile("receptor"),
      "prepared-ligand": hasPreparedMolecularFile("ligand"),
      "prepared-complex": hasPreparedMolecularFile("receptor") && hasPreparedMolecularFile("ligand"),
      "docking-complex": Boolean(dockingReceptor && dockingLigand),
      "docking-receptor": Boolean(dockingReceptor),
      "docking-ligand": Boolean(dockingLigand)
    };
    const unavailableReasons = {
      "original-receptor": "Choose an original protein file in Step 02 first.",
      "original-ligand": preparationLigandMode.value === "smiles"
        ? "SMILES has no source 3D coordinates. Prepare it in Step 02, then choose Prepared ligand."
        : "Choose an original ligand structure file in Step 02 first.",
      "original-complex": "Choose both the original protein and original ligand files in Step 02 first.",
      "reference-pdb": "Upload an original complex PDB or mmCIF in the visualization-only reference row first.",
      "prepared-receptor": "Complete receptor preparation in Step 02 first.",
      "prepared-ligand": "Complete ligand preparation in Step 02 first.",
      "prepared-complex": "Complete both receptor and ligand preparation in Step 02 first.",
      "docking-complex": "Choose both receptor and ligand PDBQT files in Step 03 first.",
      "docking-receptor": "Choose a receptor PDBQT file in Step 03 first.",
      "docking-ligand": "Choose a ligand PDBQT file in Step 03 first."
    };
    Array.from(molecularViewerSource.options).forEach(option => {
      if (option.value === "auto") return;
      const isAvailable = Boolean(available[option.value]);
      // Keep every choice visible, but only enable sources whose required files
      // or completed preparation outputs are actually available.
      option.disabled = !isAvailable;
      option.dataset.available = isAvailable ? "true" : "false";
      option.title = isAvailable ? "Available — select to display this structure."
        : (unavailableReasons[option.value] || "The required structure is not available yet.");
    });
    if (molecularViewerSource.selectedOptions[0]?.disabled) {
      molecularViewerSource.value = "auto";
    }
    molecularViewerFit.disabled = !molecularViewerReady;
    molecularViewerZoomIn.disabled = !molecularViewerReady;
    molecularViewerZoomOut.disabled = !molecularViewerReady;
    molecularViewerRotateLeft.disabled = !molecularViewerReady;
    molecularViewerRotateRight.disabled = !molecularViewerReady;
  };

  const readMolecularFile = async file => {
    if (!file) throw new Error("Choose the structure file you want to display.");
    if (!file.size) throw new Error("The selected structure file is empty.");
    if (molecularFileTextCache.has(file)) return molecularFileTextCache.get(file);
    const pending = file.text();
    molecularFileTextCache.set(file, pending);
    return pending;
  };

  const readPreparedMolecularFile = async (role, filename) => {
    const record = preparationRecords[role];
    const cacheKey = role + ":" + (record?.id || "missing") + ":" + filename;
    if (preparedMolecularTextCache.has(cacheKey)) return preparedMolecularTextCache.get(cacheKey);
    const pending = (async () => {
      const blob = await fetchPreparationFile(filename, role);
      return blob.text();
    })();
    preparedMolecularTextCache.set(cacheKey, pending);
    try {
      return await pending;
    } catch (error) {
      preparedMolecularTextCache.delete(cacheKey);
      throw error;
    }
  };

  const getMolecularViewerChoice = () => {
    const selected = molecularViewerSource.value;
    if (selected !== "auto") return selected;
    const originalLigand = getInputStructureFile(preparationLigandFile, "ligand");
    const originalReceptor = getInputStructureFile(preparationReceptorFile, "receptor");
    const dockingReceptor = getInputStructureFile($("docking-receptor-file"), "receptor");
    const dockingLigand = getInputStructureFile($("docking-ligand-file"), "ligand");
    if (molecularViewerReferencePdb.files && molecularViewerReferencePdb.files[0]) return "reference-pdb";

    // Prefer the prepared receptor PDBQT with its normalized ligand SDF.
    // If preparation is not complete, show both original Step 02 files together
    // rather than silently displaying only one half of the complex.
    if (hasPreparedMolecularFile("receptor") && hasPreparedMolecularFile("ligand")) return "prepared-complex";
    if (originalReceptor && originalLigand) return "original-complex";
    if (dockingReceptor && dockingLigand) return "docking-complex";
    if (hasPreparedMolecularFile("ligand")) return "prepared-ligand";
    if (hasPreparedMolecularFile("receptor")) return "prepared-receptor";
    if (originalLigand) return "original-ligand";
    if (originalReceptor) return "original-receptor";
    if (dockingLigand) return "docking-ligand";
    if (dockingReceptor) return "docking-receptor";
    return "auto";
  };

  const resolveMolecularViewerSources = async choice => {
    const sourceFile = async (file, kind, label) => ({
      key: file,
      kind,
      label,
      filename: file.name,
      format: molecularFileFormat(file.name),
      data: await readMolecularFile(file)
    });
    const preparedFile = async (role, filename) => ({
      key: "prepared:" + role + ":" + preparationRecords[role]?.id + ":" + filename,
      kind: role === "receptor" ? "protein" : "ligand",
      label: role === "receptor" ? "Prepared protein" : "Prepared ligand",
      filename,
      format: molecularFileFormat(filename),
      data: await readPreparedMolecularFile(role, filename)
    });

    if (choice === "original-receptor") {
      return [await sourceFile(getInputStructureFile(preparationReceptorFile, "receptor"), "protein", "Original protein")];
    }
    if (choice === "original-ligand") {
      if (preparationLigandMode.value === "smiles") {
        throw new Error("SMILES describes connectivity, not 3D coordinates. Prepare it first, then view the generated prepared ligand.");
      }
      return [await sourceFile(getInputStructureFile(preparationLigandFile, "ligand"), "ligand", "Original ligand")];
    }
    if (choice === "original-complex") {
      const receptor = getInputStructureFile(preparationReceptorFile, "receptor");
      const ligand = getInputStructureFile(preparationLigandFile, "ligand");
      if (!receptor || !ligand) {
        throw new Error("Choose both the original protein and ligand in Step 02 to view them together.");
      }
      return [
        await sourceFile(receptor, "protein", "Original protein"),
        await sourceFile(ligand, "ligand", "Original ligand")
      ];
    }
    if (choice === "reference-pdb") {
      const file = molecularViewerReferencePdb.files && molecularViewerReferencePdb.files[0];
      if (!file) throw new Error("Choose an original complex PDB or mmCIF reference file.");
      if (file.size > FILE_LIMIT) throw new Error("The visualization-only reference structure must be no larger than 8 MiB.");
      return [await sourceFile(file, "reference-complex", "Original reference PDB")];
    }
    if (choice === "prepared-receptor") {
      return [await preparedFile("receptor", "prepared_receptor.pdbqt")];
    }
    if (choice === "prepared-complex") {
      const receptor = await preparedFile("receptor", "prepared_receptor.pdbqt");
      const record = preparationRecords.ligand;
      const ligandName = record?.files?.includes("prepared_ligand.normalized.sdf")
        ? "prepared_ligand.normalized.sdf"
        : "prepared_ligand.pdbqt";
      const ligand = await preparedFile("ligand", ligandName);
      return [receptor, ligand];
    }
    if (choice === "prepared-ligand") {
      const record = preparationRecords.ligand;
      const filename = record?.files?.includes("prepared_ligand.normalized.sdf")
        ? "prepared_ligand.normalized.sdf"
        : "prepared_ligand.pdbqt";
      return [await preparedFile("ligand", filename)];
    }
    if (choice === "docking-receptor") {
      return [await sourceFile(getInputStructureFile($("docking-receptor-file"), "receptor"), "protein", "Docking receptor")];
    }
    if (choice === "docking-ligand") {
      return [await sourceFile(getInputStructureFile($("docking-ligand-file"), "ligand"), "ligand", "Docking ligand")];
    }
    if (choice === "docking-complex") {
      const receptor = getInputStructureFile($("docking-receptor-file"), "receptor");
      const ligand = getInputStructureFile($("docking-ligand-file"), "ligand");
      if (!receptor || !ligand) throw new Error("Select both the receptor and ligand PDBQT files in Step 03 to display the docking complex.");
      return [
        await sourceFile(receptor, "protein", "Docking receptor"),
        await sourceFile(ligand, "ligand", "Docking ligand")
      ];
    }

    throw new Error("Select an available molecular structure to view.");
  };

  const getMolecularSearchBoxValues = () => dockingBoxFieldIds.map(id => {
    const value = $(id).value.trim();
    return value === "" ? NaN : Number(value);
  });

  const getMolecularViewerFitZoomFactor = () => {
    const values = getMolecularSearchBoxValues();
    const sizes = values.slice(3);
    if (!molecularViewerShowBox.checked ||
        !values.every(Number.isFinite) ||
        sizes.some(value => value < MIN_DOCKING_BOX_SIZE || value > MAX_DOCKING_BOX_SIZE)) {
      return 0.88;
    }

    // Zoom out far enough for the Vina search box to remain inside the view,
    // while retaining the ligand-pocket camera focus.
    const largestDimension = Math.max(...sizes);
    return Math.max(0.34, Math.min(0.82, 16 / largestDimension));
  };

  const addMolecularSearchBox = () => {
    if (!molecularViewerShowBox.checked) return false;
    const values = getMolecularSearchBoxValues();
    if (!values.every(Number.isFinite) ||
        values.slice(3).some(value => value < MIN_DOCKING_BOX_SIZE || value > MAX_DOCKING_BOX_SIZE)) return false;

    const [centerX, centerY, centerZ, sizeX, sizeY, sizeZ] = values;
    const halfX = sizeX / 2, halfY = sizeY / 2, halfZ = sizeZ / 2;
    const corners = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      corners.push({
        key: (x > 0 ? "1" : "0") + (y > 0 ? "1" : "0") + (z > 0 ? "1" : "0"),
        x: centerX + x * halfX,
        y: centerY + y * halfY,
        z: centerZ + z * halfZ
      });
    }
    const pointByKey = Object.fromEntries(corners.map(point => [point.key, point]));
    const edges = [
      ["000","100"],["000","010"],["000","001"],["100","110"],
      ["100","101"],["010","110"],["010","011"],["001","101"],
      ["001","011"],["110","111"],["101","111"],["011","111"]
    ];
    molecularViewer.addBox({
      center: { x:centerX, y:centerY, z:centerZ },
      dimensions: { w:sizeX, h:sizeY, d:sizeZ },
      color: molecularViewerColors.box,
      opacity: 0.08
    });
    edges.forEach(([start, end]) => {
      const a = pointByKey[start], b = pointByKey[end];
      molecularViewer.addLine({
        start: { x:a.x, y:a.y, z:a.z },
        end: { x:b.x, y:b.y, z:b.z },
        color: molecularViewerColors.box,
        radius: 0.045
      });
    });
    return true;
  };

  const setMolecularViewerStatus = (message, state = "") => {
    molecularViewerStatus.textContent = message;
    molecularViewerStatus.dataset.state = state;
  };

  const initializeMolecularViewer = () => {
    if (molecularViewerReady && molecularViewer) return;
    if (!window.$3Dmol || typeof window.$3Dmol.createViewer !== "function") {
      setMolecularViewerStatus("3D viewer library unavailable", "error");
      molecularViewerPlaceholder.hidden = false;
      molecularViewerPlaceholder.querySelector("strong").textContent = "3D viewer could not be loaded";
      molecularViewerPlaceholder.querySelector("span:last-child").textContent =
        "Check that the browser can load the pinned 3Dmol.js library, then reload this page.";
      return;
    }
    try {
      molecularViewer = window.$3Dmol.createViewer(molecularViewerCanvas, {
        backgroundColor: molecularViewerColors.background,
        antialias: true
      });
      molecularViewer.setBackgroundColor(molecularViewerColors.background);
      molecularViewer.setDefaultCartoonQuality(10);
      molecularViewerReady = true;
      molecularViewerPlaceholder.hidden = true;
      window.addEventListener("resize", () => {
        if (molecularViewerReady && molecularViewer) molecularViewer.resize();
      });
      updateMolecularViewerAvailability();
      setMolecularViewerStatus("Ready · select a structure", "ready");
    } catch (error) {
      molecularViewerReady = false;
      setMolecularViewerStatus("WebGL viewer unavailable", "error");
      molecularViewerPlaceholder.hidden = false;
      molecularViewerPlaceholder.querySelector("strong").textContent = "This browser could not start the 3D viewer";
      molecularViewerPlaceholder.querySelector("span:last-child").textContent =
        error && error.message ? error.message : "Enable WebGL and reload the page.";
    }
  };

  const molecularViewerFocusRadiusAngstroms = 8.5;

  const getMolecularViewerFocusSelection = sourceModels => {
    const referenceEntry = sourceModels.find(entry => entry.source.kind === "reference-complex");
    const ligandEntry = sourceModels.find(entry => entry.source.kind === "ligand");
    const proteinEntry = sourceModels.find(entry => entry.source.kind === "protein");

    let ligandModelEntry = ligandEntry || referenceEntry;
    let ligandAtomSelection = {};

    if (referenceEntry) {
      const heteroLigandSelection = {
        hetflag: true,
        not: { resn: molecularWaterResidues }
      };
      const heteroLigandAtoms = referenceEntry.model.selectedAtoms(heteroLigandSelection);
      if (heteroLigandAtoms.length) {
        ligandAtomSelection = heteroLigandSelection;
      } else {
        const nonPolymerSelection = {
          not: { or: [
            { resn: molecularProteinResidues },
            { resn: molecularWaterResidues }
          ] }
        };
        const nonPolymerAtoms = referenceEntry.model.selectedAtoms(nonPolymerSelection);
        if (nonPolymerAtoms.length) {
          ligandAtomSelection = nonPolymerSelection;
        }
      }
    }

    if (!ligandModelEntry) {
      return proteinEntry ? { model: proteinEntry.model.getID() } : {};
    }

    const ligandAtoms = ligandModelEntry.model.selectedAtoms(ligandAtomSelection);
    const ligandCoordinates = ligandAtoms
      .filter(atom => Number.isFinite(atom.x) && Number.isFinite(atom.y) && Number.isFinite(atom.z))
      .map(atom => ({ x: atom.x, y: atom.y, z: atom.z }));

    if (!ligandCoordinates.length) {
      return { model: ligandModelEntry.model.getID() };
    }

    const radiusSquared = molecularViewerFocusRadiusAngstroms ** 2;
    const isNearLigand = atom => {
      if (!Number.isFinite(atom.x) || !Number.isFinite(atom.y) || !Number.isFinite(atom.z)) return false;
      return ligandCoordinates.some(point => {
        const dx = atom.x - point.x;
        const dy = atom.y - point.y;
        const dz = atom.z - point.z;
        return dx * dx + dy * dy + dz * dz <= radiusSquared;
      });
    };

    const ligandModelSelection = {
      model: ligandModelEntry.model.getID(),
      and: [ligandAtomSelection]
    };
    const focusParts = [ligandModelSelection];

    if (referenceEntry) {
      focusParts.push({
        model: referenceEntry.model.getID(),
        predicate: atom =>
          molecularProteinResidues.includes(atom.resn) && isNearLigand(atom)
      });
    } else if (proteinEntry) {
      focusParts.push({
        model: proteinEntry.model.getID(),
        predicate: isNearLigand
      });
    }

    return focusParts.length > 1 ? { or: focusParts } : ligandModelSelection;
  };

  const fitMolecularViewerToLigand = () => {
    if (!molecularViewerReady || !molecularViewer) return;
    molecularViewer.zoomTo(molecularViewerFocusSelection || {});
    molecularViewer.zoom(getMolecularViewerFitZoomFactor(), 140);
    molecularViewer.render();
  };

  const renderMolecularViewer = async () => {
    if (!molecularViewerReady || !molecularViewer || molecularViewerPanel.hidden) return;
    const requestId = ++molecularViewerRequestId;
    const choice = getMolecularViewerChoice();
    if (choice === "auto") {
      molecularViewer.clear();
      molecularViewer.render();
      molecularViewerLastChoice = null;
      molecularViewerLastSourceKeys = [];
      molecularViewerFocusSelection = null;
      molecularViewerPanel.dataset.state = "empty";
      molecularViewerPlaceholder.hidden = false;
      molecularViewerPlaceholder.querySelector("strong").textContent = "Select or upload a receptor or ligand structure";
      molecularViewerPlaceholder.querySelector("span:last-child").textContent =
        "Choose an original, prepared or Step 03 structure from the selector above.";
      setMolecularViewerStatus("Choose a structure to display");
      return;
    }
    const choiceLabel = molecularViewerSource.selectedOptions[0]?.textContent || choice;
    setMolecularViewerStatus("Loading " + choiceLabel + "…", "loading");
    molecularViewerNote.textContent =
      "The original ligand is displayed with its own file coordinates. It is not automatically moved into the protein's binding site.";
    try {
      const sources = await resolveMolecularViewerSources(choice);
      if (requestId !== molecularViewerRequestId) return;
      const sourceKeys = sources.map(source => source.key);
      const canPreserveView = molecularViewerLastChoice === choice &&
        molecularViewerLastSourceKeys.length === sourceKeys.length &&
        sourceKeys.every((key, index) => key === molecularViewerLastSourceKeys[index]);
      const previousView = canPreserveView ? molecularViewer.getView() : null;
      molecularViewer.clear();
      const sourceModels = [];
      const applyProteinStyle = (model, selection = { resn: molecularProteinResidues }) => {
        const proteinStyle = molecularViewerProteinStyle.value;
        if (proteinStyle === "stick") {
          model.setStyle(selection, { stick: { color: molecularViewerColors.protein, radius: 0.16 } });
        } else if (proteinStyle === "line") {
          model.setStyle(selection, { line: { color: molecularViewerColors.protein } });
        } else {
          model.setStyle(selection, { cartoon: { color: molecularViewerColors.protein } });
        }
      };
      const applyLigandStyle = (model, selection = {}) => {
        model.setColorByElement(selection, molecularLigandElementColors);
        model.setStyle(selection, {
          stick: { radius: 0.23 },
          sphere: { scale: 0.18 }
        });
      };

      sources.forEach(source => {
        const model = molecularViewer.addModel(source.data, source.format);
        sourceModels.push({ source, model });
        if (source.kind === "protein") {
          const proteinSelection = { resn: molecularProteinResidues };
          const waterSelection = { resn: molecularWaterResidues };
          const nonProteinSelection = { not: { or: [proteinSelection, waterSelection] } };
          const proteinAtoms = model.selectedAtoms(proteinSelection);
          const otherAtoms = model.selectedAtoms(nonProteinSelection);
          if (proteinAtoms.length) {
            applyProteinStyle(model, proteinSelection);
            if (otherAtoms.length) applyLigandStyle(model, nonProteinSelection);
          } else {
            applyLigandStyle(model, { not: waterSelection });
          }
        } else if (source.kind === "reference-complex") {
          const proteinSelection = { resn: molecularProteinResidues };
          const waterSelection = { resn: molecularWaterResidues };
          const smallMoleculeSelection = { not: { or: [proteinSelection, waterSelection] } };
          const proteinAtoms = model.selectedAtoms(proteinSelection);
          const smallMoleculeAtoms = model.selectedAtoms(smallMoleculeSelection);
          if (proteinAtoms.length) {
            applyProteinStyle(model, proteinSelection);
            if (smallMoleculeAtoms.length) applyLigandStyle(model, smallMoleculeSelection);
          } else {
            applyLigandStyle(model, { not: waterSelection });
          }
        } else {
          applyLigandStyle(model);
        }
      });

      // The grid belongs to the Step 03 coordinate frame, not to a specific
      // source mode. Draw it for prepared, original, reference and Step 03
      // structures whenever all six reviewed box values are available.
      const boxShown = addMolecularSearchBox();
      molecularViewerFocusSelection = getMolecularViewerFocusSelection(sourceModels);
      if (previousView) {
        molecularViewer.setView(previousView);
      } else {
        molecularViewer.zoomTo(molecularViewerFocusSelection);
        molecularViewer.zoom(getMolecularViewerFitZoomFactor(), 140);
      }
      molecularViewer.render();
      molecularViewerLastChoice = choice;
      molecularViewerLastSourceKeys = sourceKeys;
      molecularViewerPlaceholder.hidden = true;
      molecularViewerPanel.dataset.state = "loaded";
      const names = sources.map(source => source.label).join(" + ");
      const boxStatus = boxShown
        ? " · Vina box shown"
        : molecularViewerShowBox.checked
          ? " · enter all 6 box values to show the grid"
          : "";
      setMolecularViewerStatus(
        names + boxStatus + " · drag to rotate, scroll to zoom",
        "success"
      );
      molecularViewerNote.textContent = choice === "original-ligand"
        ? "The original ligand is displayed from its source PDB/SDF/MOL2 file at its stored coordinates and is not automatically aligned to the protein's binding site. Bond information is used when available in the source file."
        : choice === "original-complex"
          ? "Original protein and ligand files are shown using their source coordinates. This viewer does not translate, rotate or align either file; confirm they share the same coordinate frame before interpreting the ligand position. Protein residues are rendered as a cartoon and non-water heteroatoms as element-coloured sticks."
          : choice === "reference-pdb"
            ? "This original PDB/mmCIF is rendered directly: protein residues as a cyan cartoon and non-water heteroatoms (including the native ligand) as element-coloured sticks. The viewer preserves source coordinates and does not align the file."
            : choice === "docking-complex"
              ? "PDBQT is used for Vina input, but it does not encode ligand bond orders/connectivity explicitly. The viewer may infer bonds from distances, so use the original PDB or SDF reference above to inspect native ligand chemistry. Coordinates are not aligned automatically."
              : choice === "docking-ligand"
                ? "PDBQT ligand connectivity may be inferred because the format does not encode explicit bond orders. Use an original PDB, SDF or MOL2 source to inspect the ligand's native connectivity."
                : "Original and prepared structures are shown using their stored coordinates. Separate files are not automatically aligned to one another.";
      molecularViewerNote.textContent += boxShown
        ? " The Vina search box is drawn from the six values in Step 03."
        : molecularViewerShowBox.checked
          ? " To display the Vina search box, enter Center X, Center Y, Center Z, Size X, Size Y and Size Z in Step 03. The viewer does not guess docking coordinates."
          : " Enable Show Vina search box after entering all six Step 03 box values to display the grid.";
      requestAnimationFrame(() => {
        if (molecularViewerReady) molecularViewer.resize();
      });
    } catch (error) {
      if (requestId !== molecularViewerRequestId) return;
      molecularViewer.clear();
      molecularViewer.render();
      molecularViewerLastChoice = null;
      molecularViewerLastSourceKeys = [];
      molecularViewerFocusSelection = null;
      molecularViewerPanel.dataset.state = "error";
      molecularViewerPlaceholder.hidden = false;
      molecularViewerPlaceholder.querySelector("strong").textContent = "Structure could not be displayed";
      molecularViewerPlaceholder.querySelector("span:last-child").textContent = error.message;
      setMolecularViewerStatus(error.message, "error");
      molecularViewerNote.textContent =
        "No structure was changed or uploaded by the viewer. Choose another available structure or check that the selected file contains supported molecular coordinates.";
    }
  };

  const scheduleMolecularViewerRefresh = () => {
    if (molecularViewerRefreshTimer !== null) window.clearTimeout(molecularViewerRefreshTimer);
    molecularViewerRefreshTimer = window.setTimeout(() => {
      molecularViewerRefreshTimer = null;
      renderMolecularViewer();
    }, 140);
  };

  molecularViewerReferencePdb.addEventListener("change", () => {
    const file = molecularViewerReferencePdb.files && molecularViewerReferencePdb.files[0];
    if (file && !/\.(pdb|cif|mmcif)$/i.test(file.name)) {
      molecularViewerReferencePdb.value = "";
      molecularViewerReferenceFilename.textContent = "Choose a PDB, CIF or mmCIF file";
      molecularViewerReferenceFilename.classList.remove("has-file");
      setMolecularViewerStatus("Unsupported reference format · choose PDB or mmCIF", "error");
      updateMolecularViewerAvailability();
      scheduleMolecularViewerRefresh();
      return;
    }
    if (file && file.size > FILE_LIMIT) {
      molecularViewerReferencePdb.value = "";
      molecularViewerReferenceFilename.textContent = "Reference structure exceeds 8 MiB";
      molecularViewerReferenceFilename.classList.remove("has-file");
      setMolecularViewerStatus("Reference file is larger than 8 MiB", "error");
      updateMolecularViewerAvailability();
      scheduleMolecularViewerRefresh();
      return;
    }
    molecularViewerReferenceFilename.textContent = file
      ? file.name + " · " + formatFileSize(file.size)
      : "No reference structure selected";
    molecularViewerReferenceFilename.classList.toggle("has-file", Boolean(file));
    updateMolecularViewerAvailability();
    molecularViewerSource.value = file ? "reference-pdb" : "auto";
    scheduleMolecularViewerRefresh();
  });

  molecularViewerReferenceClear.addEventListener("click", () => {
    molecularViewerReferencePdb.value = "";
    molecularViewerReferenceFilename.textContent = "No reference structure selected";
    molecularViewerReferenceFilename.classList.remove("has-file");
    if (molecularViewerSource.value === "reference-pdb") molecularViewerSource.value = "auto";
    updateMolecularViewerAvailability();
    scheduleMolecularViewerRefresh();
  });

  molecularViewerToggle.addEventListener("click", () => {
    const shouldOpen = molecularViewerPanel.hidden;
    if (!shouldOpen) {
      molecularViewerPanel.hidden = true;
      molecularViewerToggle.setAttribute("aria-expanded", "false");
      molecularViewerToggleLabel.textContent = "Open 3D structure viewer";
      molecularViewerRequestId += 1;
      return;
    }

    molecularViewerPanel.hidden = false;
    molecularViewerToggle.setAttribute("aria-expanded", "true");
    molecularViewerToggleLabel.textContent = "Close 3D structure viewer";
    initializeMolecularViewer();
    updateMolecularViewerAvailability();
    window.requestAnimationFrame(() => {
      if (!molecularViewerPanel.hidden && molecularViewerReady && molecularViewer) {
        molecularViewer.resize();
        scheduleMolecularViewerRefresh();
      }
    });
  });

  molecularViewerSource.addEventListener("change", scheduleMolecularViewerRefresh);
  molecularViewerProteinStyle.addEventListener("change", scheduleMolecularViewerRefresh);
  molecularViewerShowBox.addEventListener("change", scheduleMolecularViewerRefresh);
  molecularViewerFit.addEventListener("click", fitMolecularViewerToLigand);
  molecularViewerZoomIn.addEventListener("click", () => {
    if (!molecularViewerReady || !molecularViewer) return;
    molecularViewer.zoom(1.25, 160);
    molecularViewer.render();
  });
  molecularViewerZoomOut.addEventListener("click", () => {
    if (!molecularViewerReady || !molecularViewer) return;
    molecularViewer.zoom(0.8, 160);
    molecularViewer.render();
  });
  molecularViewerRotateLeft.addEventListener("click", () => {
    if (!molecularViewerReady || !molecularViewer) return;
    molecularViewer.rotate(-90, "y", 180);
    molecularViewer.render();
  });
  molecularViewerRotateRight.addEventListener("click", () => {
    if (!molecularViewerReady || !molecularViewer) return;
    molecularViewer.rotate(90, "y", 180);
    molecularViewer.render();
  });

  updateMolecularViewerAvailability();

  const validateDockingBoxAgainstReceptor = async (receptorFile, settings) => {
    const extent = await ensureDockingReceptorGeometry(receptorFile);
    const centers = [settings.center_x, settings.center_y, settings.center_z];
    const dimensions = [settings.size_x, settings.size_y, settings.size_z];
    for (let axis = 0; axis < 3; axis += 1) {
      const boxMinimum = centers[axis] - dimensions[axis] / 2;
      const boxMaximum = centers[axis] + dimensions[axis] / 2;
      if (boxMaximum < extent.minimum[axis] || boxMinimum > extent.maximum[axis]) {
        throw new Error(
          "The docking box does not overlap the receptor's coordinate extent. " +
          "Move the box to cover the receptor or use a P2Rank suggestion."
        );
      }
    }
  };

  const collectSettings = () => {
    const settings = {
      center_x: numericValue("docking-center-x"),
      center_y: numericValue("docking-center-y"),
      center_z: numericValue("docking-center-z"),
      size_x: numericValue("docking-size-x"),
      size_y: numericValue("docking-size-y"),
      size_z: numericValue("docking-size-z"),
      cpu: numericValue("docking-cpu"),
      exhaustiveness: numericValue("docking-exhaustiveness"),
      num_modes: numericValue("docking-num-modes"),
      energy_range: numericValue("docking-energy-range"),
      min_rmsd: numericValue("docking-min-rmsd")
    };
    const dimensions = [settings.size_x, settings.size_y, settings.size_z];
    if (dimensions.some(value => value < MIN_DOCKING_BOX_SIZE || value > MAX_DOCKING_BOX_SIZE)) {
      throw new Error("Each binding-site box dimension must be between 1 and 50 Å.");
    }
    if (!dockingBoxConfirmation.checked) {
      throw new Error("Review the binding-site coordinates and dimensions, then confirm the box before docking.");
    }
    ["cpu", "exhaustiveness", "num_modes"].forEach(key => {
      if (!Number.isInteger(settings[key])) {
        throw new Error(key.replaceAll("_", " ") + " must be a whole number.");
      }
    });

    const seedText = $("docking-seed").value.trim();
    if (seedText) {
      const seed = Number(seedText);
      if (!Number.isSafeInteger(seed) || seed < 1 || seed > 2147483647) {
        throw new Error("Random seed must be a whole number from 1 to 2147483647.");
      }
      settings.seed = seed;
    }
    return settings;
  };

  dockingForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (dockingBusy) return;
    if (!runnerSession || !dockingSession) {
      setDockingFeedback("Connect and verify the local runner before submitting a docking job.", "error");
      return;
    }

    const receptor = $("docking-receptor-file").files[0];
    const ligand = $("docking-ligand-file").files[0];
    if (!receptor || !ligand) {
      setDockingFeedback("Select both a receptor PDBQT and a ligand PDBQT file.", "error");
      return;
    }
    if (!receptor.name.toLowerCase().endsWith(".pdbqt") || !ligand.name.toLowerCase().endsWith(".pdbqt")) {
      setDockingFeedback("Both structure files must have the .pdbqt extension.", "error");
      return;
    }
    if (!receptor.size || !ligand.size) {
      setDockingFeedback("The selected structure files cannot be empty.", "error");
      return;
    }
    if (receptor.size > FILE_LIMIT || ligand.size > FILE_LIMIT) {
      setDockingFeedback("Each PDBQT file must be 8 MiB or smaller.", "error");
      return;
    }
    if (receptor.size + ligand.size > TOTAL_FILE_LIMIT) {
      setDockingFeedback("The combined receptor and ligand files must be 12 MiB or smaller.", "error");
      return;
    }

    let settings;
    try {
      settings = collectSettings();
      await validateDockingBoxAgainstReceptor(receptor, settings);
    } catch (error) {
      setDockingFeedback(error.message, "error");
      return;
    }

    dockingBusy = true;
    dockingJobInProgress = true;
    updatePreparationControls();
    setFormDisabled(true);
    setDockingFeedback("Reading the PDBQT files and sending them to the paired local runner…");
    try {
      const payload = {
        receptor_base64: await fileToBase64(receptor),
        ligand_base64: await fileToBase64(ligand),
        settings
      };
      const response = await fetchJobJson("/v1/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const job = response.job;
      if (!job || typeof job.job_id !== "string" || !/^[0-9a-f]{32}$/.test(job.job_id)) {
        throw new Error("The local runner did not return a valid docking job ID.");
      }

      saveJobId(job.job_id);
      dockingResults.hidden = false;
      setDockingJobUi(job);
      setDockingFeedback("The docking job was submitted to your computer.", "success");
      dockingResults.scrollIntoView({ behavior: "smooth", block: "start" });
      pollJob();
    } catch (error) {
      dockingJobInProgress = false;
      setFormDisabled(false);
      setDockingFeedback(error.message, "error");
    } finally {
      dockingBusy = false;
      updatePreparationControls();
    }
  });

  dockingCancelButton.addEventListener("click", async () => {
    if (!activeJobId || !dockingSession) return;
    dockingCancelButton.disabled = true;
    setDockingFeedback("Sending the cancellation request to the local runner…");
    try {
      await fetchJobJson("/v1/jobs/" + activeJobId + "/cancel", { method: "POST" });
      dockingJobDetail.textContent = "Cancellation requested. Waiting for the Vina process to stop…";
      stopPolling();
      pollJob();
    } catch (error) {
      setDockingFeedback(error.message, "error");
    } finally {
      dockingCancelButton.disabled = false;
    }
  });

  dockingCleanupButton.addEventListener("click", async () => {
    if (!activeJobId || !dockingSession) return;
    dockingCleanupButton.disabled = true;
    try {
      await fetchJobJson("/v1/jobs/" + activeJobId + "/cleanup", { method: "POST" });
      stopPolling();
      forgetJobId();
      clearDownloadLinks();
      stopProgressClock(null, "00:00");
      dockingProgressPanel.hidden = true;
      dockingProgressTrack.classList.remove("is-queued", "is-complete", "is-stopped");
      dockingProgressFill.removeAttribute("aria-valuenow");
      dockingProgressFill.setAttribute("aria-valuetext", "Waiting for a docking job");
      dockingAffinityBody.replaceChildren();
      dockingAffinityResults.hidden = true;
      dockingResults.hidden = true;
      dockingCancelButton.hidden = false;
      dockingCleanupButton.hidden = true;
      setFormDisabled(false);
      dockingForm.reset();
      updateMolecularViewerAvailability();
      scheduleMolecularViewerRefresh();
      $("docking-receptor-filename").textContent = "No file selected";
      $("docking-ligand-filename").textContent = "No file selected";
      $("docking-receptor-filename").classList.remove("has-file");
      $("docking-ligand-filename").classList.remove("has-file");
      setDockingFeedback("The local job folder was deleted. You can submit another docking job.", "success");
      document.getElementById("docking-workflow").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      setDockingFeedback(error.message, "error");
    } finally {
      dockingCleanupButton.disabled = false;
    }
  });

  dockingFormFields.disabled = true;
  const copyCommandButtons = document.querySelectorAll("[data-copy-source]");
  copyCommandButtons.forEach(button => {
    const source = $(button.dataset.copySource);
    const status = $(button.dataset.copyStatus);
    if (!source || !status) return;

    const defaultLabel = button.textContent.trim();
    button.addEventListener("click", async () => {
      const commands = source.textContent.trim();
      button.disabled = true;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(commands);
        } else {
          const temporary = document.createElement("textarea");
          temporary.value = commands;
          temporary.setAttribute("readonly", "");
          temporary.style.position = "fixed";
          temporary.style.opacity = "0";
          document.body.appendChild(temporary);
          temporary.select();
          const copied = document.execCommand("copy");
          temporary.remove();
          if (!copied) throw new Error("Clipboard access is unavailable. Select and copy the commands manually.");
        }
        status.textContent = "Commands copied. Paste them into your terminal.";
        status.dataset.state = "success";
        button.textContent = "Copied ✓";
      } catch (error) {
        status.textContent = error.message || "Could not copy automatically. Select and copy the command block manually.";
        status.dataset.state = "error";
      } finally {
        button.disabled = false;
        window.setTimeout(() => { button.textContent = defaultLabel; }, 2200);
      }
    });
  });

  const initializeWelcomeMascot = () => {
    const mascot = document.querySelector(".docking-welcome-mascot");
    if (!mascot) return;

    const bubbles = [
      {
        element: mascot.querySelector('[data-welcome-message="greeting"]'),
        lines: ["Hi!", "First time here?"]
      },
      {
        element: mascot.querySelector('[data-welcome-message="guide"]'),
        lines: ["See here for", "installation steps!"]
      }
    ];
    const liveRegion = mascot.querySelector(".docking-welcome-live");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pause = (duration) => new Promise(resolve => window.setTimeout(resolve, duration));

    if (bubbles.some(item => !item.element) || !liveRegion) return;
    if (reducedMotion) {
      bubbles[0].element.textContent = bubbles[0].lines.join(" ");
      bubbles[0].element.classList.add("is-visible");
      return;
    }

    const typeBubble = async ({ element, lines }) => {
      element.replaceChildren();
      element.classList.add("is-visible");
      element.setAttribute("aria-hidden", "false");
      const allWords = [];
      for (const line of lines) {
        const lineNode = document.createElement("span");
        lineNode.className = "docking-welcome-line";
        element.appendChild(lineNode);
        for (const word of line.split(/\\s+/)) {
          const wordNode = document.createElement("span");
          wordNode.className = "docking-welcome-word";
          wordNode.textContent = word;
          lineNode.appendChild(wordNode);
          allWords.push(word);
          await pause(340);
        }
      }
      liveRegion.textContent = lines.join(" ");
      await pause(1900);
      element.classList.remove("is-visible");
      element.setAttribute("aria-hidden", "true");
      await pause(430);
    };

    const play = async () => {
      while (document.contains(mascot)) {
        for (const bubble of bubbles) {
          await typeBubble(bubble);
        }
        await pause(700);
      }
    };
    play();
  };

  initializeWelcomeMascot();

  const savedSession = readSavedSession();
  if (savedSession) {
    runnerUrlInput.value = savedSession.origin;
  }
})();
