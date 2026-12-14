/* =========================================================
   COMPARE
   Compare Lists / Compare JSON

   Features:
   - Compare two text lists
   - Compare two JSON inputs
   - Upload TXT and JSON files
   - Multiple delimiters
   - Case-sensitive / insensitive
   - Remove duplicates
   - Only in A / Only in B / In Both
   - Summary statistics
   - Copy results
   - Export CSV

   No external library required.
   ========================================================= */

/* =========================================================
   STATE
   ========================================================= */

let compareMode = "list";

let compareFiles = {
  a: null,
  b: null,
};

let compareLastResult = null;

/* =========================================================
   RENDER UI
   ========================================================= */

function renderCompare() {
  return `
        <div class="card compare-tool">

            <h2>Compare</h2>

            <p class="description">
                Compare two lists or JSON datasets and identify
                differences and matching values.
            </p>


            <!-- MODE SELECTOR -->

            <div class="form-group">
                <label>Comparison Mode</label>

                <div class="compare-mode-selector">

                    <button
                        type="button"
                        class="compare-mode-btn active"
                        data-mode="list"
                    >
                        Compare Lists
                    </button>

                    <button
                        type="button"
                        class="compare-mode-btn"
                        data-mode="json"
                    >
                        Compare JSON
                    </button>

                </div>
            </div>


            <!-- INPUTS -->

            <div class="compare-input-grid">

                <!-- LIST A -->

                <div class="compare-input-panel">

                    <div class="compare-panel-header">
                        <h3>List A</h3>

                        <span
                            id="compareCountA"
                            class="compare-count"
                        >
                            0 items
                        </span>
                    </div>

                    <textarea
                        id="compareInputA"
                        rows="12"
                        placeholder="Paste List A here..."
                        spellcheck="false"
                    ></textarea>

                    <div class="compare-file-control">

                        <label
                            for="compareFileA"
                            class="compare-upload-label"
                        >
                            Upload File A
                        </label>

                        <input
                            type="file"
                            id="compareFileA"
                            accept=".txt,.json,.csv"
                            hidden
                        >

                        <span
                            id="compareFileAName"
                            class="compare-file-name"
                        >
                            No file selected
                        </span>

                    </div>

                </div>


                <!-- LIST B -->

                <div class="compare-input-panel">

                    <div class="compare-panel-header">
                        <h3>List B</h3>

                        <span
                            id="compareCountB"
                            class="compare-count"
                        >
                            0 items
                        </span>
                    </div>

                    <textarea
                        id="compareInputB"
                        rows="12"
                        placeholder="Paste List B here..."
                        spellcheck="false"
                    ></textarea>

                    <div class="compare-file-control">

                        <label
                            for="compareFileB"
                            class="compare-upload-label"
                        >
                            Upload File B
                        </label>

                        <input
                            type="file"
                            id="compareFileB"
                            accept=".txt,.json,.csv"
                            hidden
                        >

                        <span
                            id="compareFileBName"
                            class="compare-file-name"
                        >
                            No file selected
                        </span>

                    </div>

                </div>

            </div>


            <!-- LIST OPTIONS -->

            <div
                id="compareListOptions"
                class="compare-options"
            >

                <div class="form-group">

                    <label for="compareDelimiter">
                        Item Separator
                    </label>

                    <select id="compareDelimiter">

                        <option value="newline">
                            Line break
                        </option>

                        <option value="tab">
                            Tab
                        </option>

                        <option value="comma">
                            Comma ,
                        </option>

                        <option value="semicolon">
                            Semicolon ;
                        </option>

                        <option value="period">
                            Period .
                        </option>

                        <option value="doublequote">
                            Double quote "
                        </option>

                        <option value="singlequote">
                            Single quote '
                        </option>

                        <option value="pipe">
                            Pipe |
                        </option>

                    </select>

                </div>

                <div class="form-group">

                    <label for="compareCustomDelimiter">
                        Custom Separator (Optional)
                    </label>

                    <input
                        type="text"
                        id="compareCustomDelimiter"
                        placeholder="Example: ::"
                    >

                </div>

            </div>


            <!-- JSON OPTIONS -->

            <div
                id="compareJsonOptions"
                class="compare-options"
                hidden
            >

                <div class="form-group">

                    <label for="compareJsonPathA">
                        JSON Property Path - List A
                    </label>

                    <input
                        type="text"
                        id="compareJsonPathA"
                        placeholder="Example: omsProductCode or data.items.id"
                    >

                    <p class="description">
                        Leave empty to compare primitive values
                        or complete JSON objects.
                    </p>

                </div>

                <div class="form-group">

                    <label for="compareJsonPathB">
                        JSON Property Path - List B
                    </label>

                    <input
                        type="text"
                        id="compareJsonPathB"
                        placeholder="Example: omsProductCode or data.items.id"
                    >

                    <p class="description">
                        Use a separate path if List A and List B
                        have different JSON structures.
                    </p>

                </div>

            </div>


            <!-- GENERAL OPTIONS -->

            <div class="compare-settings">

                <label class="compare-checkbox">
                    <input
                        type="checkbox"
                        id="compareCaseInsensitive"
                    >
                    <span>Case insensitive</span>
                </label>

                <label class="compare-checkbox">
                    <input
                        type="checkbox"
                        id="compareRemoveDuplicates"
                        checked
                    >
                    <span>Remove duplicates</span>
                </label>

                <label class="compare-checkbox">
                    <input
                        type="checkbox"
                        id="compareTrimValues"
                        checked
                    >
                    <span>Trim whitespace</span>
                </label>

                <label class="compare-checkbox">
                    <input
                        type="checkbox"
                        id="compareSortResults"
                        checked
                    >
                    <span>Sort results</span>
                </label>

            </div>


            <!-- ACTIONS -->

            <div class="actions">

                <button
                    type="button"
                    id="compareProcessButton"
                >
                    Compare
                </button>

                <button
                    type="button"
                    id="compareExportButton"
                    class="button-secondary"
                    disabled
                >
                    Export CSV
                </button>

                <button
                    type="button"
                    id="compareClearButton"
                    class="button-secondary"
                >
                    Clear
                </button>

            </div>


            <!-- STATUS -->

            <div
                id="compareStatus"
                class="compare-status"
                aria-live="polite"
            ></div>


            <!-- RESULTS -->

            <div
                id="compareResults"
                class="compare-results"
            ></div>

        </div>
    `;
}

/* =========================================================
   INITIALIZE
   ========================================================= */

function initCompare() {
  compareMode = "list";

  compareFiles = {
    a: null,
    b: null,
  };

  compareLastResult = null;

  const inputA = document.getElementById("compareInputA");
  const inputB = document.getElementById("compareInputB");

  const fileA = document.getElementById("compareFileA");
  const fileB = document.getElementById("compareFileB");

  const processButton = document.getElementById("compareProcessButton");

  const exportButton = document.getElementById("compareExportButton");

  const clearButton = document.getElementById("compareClearButton");

  if (
    !inputA ||
    !inputB ||
    !fileA ||
    !fileB ||
    !processButton ||
    !exportButton ||
    !clearButton
  ) {
    console.error("Compare: Required elements were not found.");

    return;
  }

  /* MODE BUTTONS */

  document.querySelectorAll(".compare-mode-btn").forEach((button) => {
    button.addEventListener("click", function () {
      setCompareMode(this.dataset.mode);
    });
  });

  /* TEXT INPUT */

  inputA.addEventListener("input", function () {
    compareFiles.a = null;

    document.getElementById("compareFileAName").textContent = "Manual input";

    updateCompareInputCount();
    clearCompareOutput();
  });

  inputB.addEventListener("input", function () {
    compareFiles.b = null;

    document.getElementById("compareFileBName").textContent = "Manual input";

    updateCompareInputCount();
    clearCompareOutput();
  });

  /* FILE INPUT */

  fileA.addEventListener("change", function () {
    handleCompareFile(this.files[0], "a");
  });

  fileB.addEventListener("change", function () {
    handleCompareFile(this.files[0], "b");
  });

  /* SETTINGS */

  [
    "compareDelimiter",
    "compareCustomDelimiter",
    "compareJsonPathA",
    "compareJsonPathB",
    "compareCaseInsensitive",
    "compareRemoveDuplicates",
    "compareTrimValues",
    "compareSortResults",
  ].forEach((id) => {
    const element = document.getElementById(id);

    if (!element) return;

    element.addEventListener("change", clearCompareOutput);
  });

  /* ACTIONS */

  processButton.addEventListener("click", processCompare);

  exportButton.addEventListener("click", exportCompareCSV);

  clearButton.addEventListener("click", clearCompare);

  updateCompareInputCount();
}

/* =========================================================
   MODE HANDLING
   ========================================================= */

function setCompareMode(mode) {
  if (!["list", "json"].includes(mode)) {
    return;
  }

  compareMode = mode;

  document.querySelectorAll(".compare-mode-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });

  document.getElementById("compareListOptions").hidden = mode !== "list";

  document.getElementById("compareJsonOptions").hidden = mode !== "json";

  document.getElementById("compareInputA").placeholder =
    mode === "json" ? "Paste JSON for List A..." : "Paste List A here...";

  document.getElementById("compareInputB").placeholder =
    mode === "json" ? "Paste JSON for List B..." : "Paste List B here...";

  clearCompareOutput();
}

/* =========================================================
   FILE HANDLING
   ========================================================= */

async function handleCompareFile(file, side) {
  if (!file) return;

  const maxSize = 10 * 1024 * 1024;

  if (file.size > maxSize) {
    setCompareStatus("File size exceeds the 10 MB limit.", "error");

    return;
  }

  try {
    const content = await file.text();

    const input = document.getElementById(
      side === "a" ? "compareInputA" : "compareInputB",
    );

    input.value = content;

    compareFiles[side] = file;

    document.getElementById(
      side === "a" ? "compareFileAName" : "compareFileBName",
    ).textContent = file.name;

    updateCompareInputCount();
    clearCompareOutput();
  } catch (error) {
    setCompareStatus(`Unable to read file: ${error.message}`, "error");
  }
}

/* =========================================================
   INPUT COUNTER
   ========================================================= */

function updateCompareInputCount() {
  const inputA = document.getElementById("compareInputA");
  const inputB = document.getElementById("compareInputB");

  if (!inputA || !inputB) return;

  const countA = countCompareInput(inputA.value);
  const countB = countCompareInput(inputB.value);

  document.getElementById("compareCountA").textContent = `${countA} items`;

  document.getElementById("compareCountB").textContent = `${countB} items`;
}

function countCompareInput(value) {
  if (!value.trim()) return 0;

  if (compareMode === "json") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed.length;
      }

      return 1;
    } catch {
      return 0;
    }
  }

  const delimiter = getCompareDelimiter();

  return value.split(delimiter).filter((item) => item.trim() !== "").length;
}

/* =========================================================
   DELIMITER
   ========================================================= */

function getCompareDelimiter() {
  const custom = document.getElementById("compareCustomDelimiter").value;

  if (custom) {
    return custom;
  }

  const delimiter = document.getElementById("compareDelimiter").value;

  const delimiters = {
    newline: /\r?\n/,
    tab: /\t/,
    comma: /,/,
    semicolon: /;/,
    period: /\./,
    doublequote: /"/,
    singlequote: /'/,
    pipe: /\|/,
  };

  return delimiters[delimiter] || /\r?\n/;
}

/* =========================================================
   NORMALIZE INPUT
   ========================================================= */

function normalizeCompareValue(value, options = {}) {
  let result;

  if (typeof value === "string") {
    result = value;
  } else if (
    value === null ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    result = String(value);
  } else {
    result = JSON.stringify(value);
  }

  if (options.trim) {
    result = result.trim();
  }

  if (options.caseInsensitive) {
    result = result.toLowerCase();
  }

  return result;
}

/* =========================================================
   PARSE LIST MODE
   ========================================================= */

function parseCompareList(value) {
  const delimiter = getCompareDelimiter();

  return value
    .split(delimiter)
    .map((item) => item.trim())
    .filter((item) => item !== "");
}

/* =========================================================
   JSON PROPERTY PATH
   ========================================================= */

function getCompareJsonPathValue(object, path) {
  if (!path.trim()) {
    return object;
  }

  const parts = path
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .filter(Boolean);

  let current = object;

  for (const part of parts) {
    if (
      current === null ||
      current === undefined ||
      !Object.prototype.hasOwnProperty.call(Object(current), part)
    ) {
      throw new Error(`JSON property path not found: ${path}`);
    }

    current = current[part];
  }

  return current;
}

/* =========================================================
   PARSE JSON MODE
   ========================================================= */

function parseCompareJson(value, propertyPath, side) {
  let parsed;

  try {
    parsed = JSON.parse(value);
  } catch (error) {
    throw new Error(`Invalid JSON in List ${side}: ${error.message}`);
  }

  let items;

  if (Array.isArray(parsed)) {
    items = parsed;
  } else {
    items = [parsed];
  }

  if (propertyPath.trim()) {
    items = items.map((item, index) => {
      const extracted = getCompareJsonPathValue(item, propertyPath);

      if (extracted === null || extracted === undefined) {
        throw new Error(`Empty value at List ${side}, item ${index + 1}.`);
      }

      return extracted;
    });
  }

  return items;
}

/* =========================================================
   GET SETTINGS
   ========================================================= */

function getCompareOptions() {
  return {
    caseInsensitive: document.getElementById("compareCaseInsensitive").checked,

    removeDuplicates: document.getElementById("compareRemoveDuplicates")
      .checked,

    trim: document.getElementById("compareTrimValues").checked,

    sort: document.getElementById("compareSortResults").checked,
  };
}

/* =========================================================
   PREPARE DATA
   ========================================================= */

function prepareCompareData(values, options) {
  const records = [];
  const seen = new Set();

  values.forEach((value) => {
    if (value === null || value === undefined) {
      return;
    }

    const displayValue =
      typeof value === "string" ? value : JSON.stringify(value);

    const normalized = normalizeCompareValue(value, options);

    if (!normalized && options.trim) {
      return;
    }

    if (options.removeDuplicates && seen.has(normalized)) {
      return;
    }

    seen.add(normalized);

    records.push({
      value: displayValue,
      normalized,
    });
  });

  return records;
}

/* =========================================================
   SORT
   ========================================================= */

function sortCompareValues(values) {
  return values.sort((a, b) => {
    return a.localeCompare(b, undefined, {
      numeric: true,
      sensitivity: "base",
    });
  });
}

/* =========================================================
   MAIN COMPARISON
   ========================================================= */

function processCompare() {
  const inputA = document.getElementById("compareInputA").value;

  const inputB = document.getElementById("compareInputB").value;

  if (!inputA.trim() || !inputB.trim()) {
    setCompareStatus("Please provide both List A and List B.", "error");

    return;
  }

  const processButton = document.getElementById("compareProcessButton");

  processButton.disabled = true;

  try {
    const options = getCompareOptions();

    let rawA;
    let rawB;

    if (compareMode === "json") {
      rawA = parseCompareJson(
        inputA,
        document.getElementById("compareJsonPathA").value,
        "A",
      );

      rawB = parseCompareJson(
        inputB,
        document.getElementById("compareJsonPathB").value,
        "B",
      );
    } else {
      rawA = parseCompareList(inputA);
      rawB = parseCompareList(inputB);
    }

    const listA = prepareCompareData(rawA, options);

    const listB = prepareCompareData(rawB, options);

    const mapA = new Map();
    const mapB = new Map();

    listA.forEach((item) => {
      if (!mapA.has(item.normalized)) {
        mapA.set(item.normalized, item.value);
      }
    });

    listB.forEach((item) => {
      if (!mapB.has(item.normalized)) {
        mapB.set(item.normalized, item.value);
      }
    });

    const onlyA = [];
    const onlyB = [];
    const both = [];

    mapA.forEach((value, key) => {
      if (mapB.has(key)) {
        both.push(value);
      } else {
        onlyA.push(value);
      }
    });

    mapB.forEach((value, key) => {
      if (!mapA.has(key)) {
        onlyB.push(value);
      }
    });

    if (options.sort) {
      sortCompareValues(onlyA);
      sortCompareValues(onlyB);
      sortCompareValues(both);
    }

    compareLastResult = {
      listA,
      listB,
      onlyA,
      onlyB,
      both,

      stats: {
        totalA: listA.length,
        totalB: listB.length,
        onlyA: onlyA.length,
        onlyB: onlyB.length,
        both: both.length,
        difference: listA.length - listB.length,
      },
    };

    renderCompareResults(compareLastResult);

    setCompareStatus("Comparison completed successfully.", "success");

    document.getElementById("compareExportButton").disabled = false;
  } catch (error) {
    console.error("Compare Error:", error);

    setCompareStatus(error.message, "error");
  } finally {
    processButton.disabled = false;
  }
}

/* =========================================================
   RENDER RESULTS
   ========================================================= */

function renderCompareResults(result) {
  const container = document.getElementById("compareResults");

  const stats = result.stats;

  container.innerHTML = `

        <!-- SUMMARY -->

        <div class="compare-result-section">

            <h3>Comparison Summary</h3>

            <div class="compare-stat-grid">

                <div class="compare-stat-card">
                    <span>Items in A</span>
                    <strong>${stats.totalA.toLocaleString()}</strong>
                </div>

                <div class="compare-stat-card">
                    <span>Items in B</span>
                    <strong>${stats.totalB.toLocaleString()}</strong>
                </div>

                <div class="compare-stat-card compare-stat-a">
                    <span>Only in A</span>
                    <strong>${stats.onlyA.toLocaleString()}</strong>
                </div>

                <div class="compare-stat-card compare-stat-b">
                    <span>Only in B</span>
                    <strong>${stats.onlyB.toLocaleString()}</strong>
                </div>

                <div class="compare-stat-card compare-stat-match">
                    <span>In Both</span>
                    <strong>${stats.both.toLocaleString()}</strong>
                </div>

                <div class="compare-stat-card">
                    <span>Difference (A - B)</span>
                    <strong>${stats.difference.toLocaleString()}</strong>
                </div>

            </div>

        </div>


        <!-- RESULT COLUMNS -->

        <div class="compare-result-grid">

            ${renderCompareResultColumn(
              "Only in List A",
              result.onlyA,
              "only-a",
            )}

            ${renderCompareResultColumn(
              "Only in List B",
              result.onlyB,
              "only-b",
            )}

            ${renderCompareResultColumn("In Both Lists", result.both, "both")}

        </div>

    `;
}

/* =========================================================
   RESULT COLUMN
   ========================================================= */

function renderCompareResultColumn(title, values, type) {
  const escapedTitle = escapeCompareHtml(title);

  const content = values.length
    ? values
        .map(
          (value) => `
            <div class="compare-result-item">
                ${escapeCompareHtml(value)}
            </div>
        `,
        )
        .join("")
    : `
            <div class="compare-empty">
                No items found
            </div>
        `;

  return `
        <div class="compare-result-column ${type}">

            <div class="compare-result-header">

                <div>
                    <h4>${escapedTitle}</h4>

                    <span>
                        ${values.length.toLocaleString()} items
                    </span>
                </div>

                <button
                    type="button"
                    class="compare-copy-btn"
                    data-copy-type="${type}"
                    ${values.length ? "" : "disabled"}
                >
                    Copy
                </button>

            </div>

            <div class="compare-result-list">
                ${content}
            </div>

        </div>
    `;
}

/* =========================================================
   COPY RESULT
   ========================================================= */

async function copyCompareResult(type) {
  if (!compareLastResult) return;

  const resultMap = {
    "only-a": compareLastResult.onlyA,
    "only-b": compareLastResult.onlyB,
    both: compareLastResult.both,
  };

  const values = resultMap[type];

  if (!values) return;

  try {
    await navigator.clipboard.writeText(values.join("\n"));

    setCompareStatus(`Copied ${values.length} items to clipboard.`, "success");
  } catch (error) {
    setCompareStatus(
      "Unable to copy to clipboard. Check browser permissions.",
      "error",
    );
  }
}

/* =========================================================
   RESULT COPY EVENT
   ========================================================= */

document.addEventListener("click", function (event) {
  const button = event.target.closest(".compare-copy-btn");

  if (!button) return;

  copyCompareResult(button.dataset.copyType);
});

/* =========================================================
   EXPORT CSV
   ========================================================= */

function exportCompareCSV() {
  if (!compareLastResult) return;

  const result = compareLastResult;

  const rows = [
    ["Category", "Value"],

    ...result.onlyA.map((value) => ["Only in A", value]),

    ...result.onlyB.map((value) => ["Only in B", value]),

    ...result.both.map((value) => ["In Both", value]),
  ];

  const csv = rows
    .map((row) => {
      return row
        .map((value) => {
          const text = String(value ?? "");

          return `"${text.replace(/"/g, '""')}"`;
        })
        .join(",");
    })
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  downloadCompareFile(blob, "Compare_Result.csv");
}

/* =========================================================
   DOWNLOAD HELPER
   ========================================================= */

function downloadCompareFile(blob, filename) {
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);

  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

/* =========================================================
   STATUS
   ========================================================= */

function setCompareStatus(message, type = "") {
  const status = document.getElementById("compareStatus");

  if (!status) return;

  status.className = "compare-status";

  if (type) {
    status.classList.add(type);
  }

  status.textContent = message;
}

/* =========================================================
   CLEAR OUTPUT
   ========================================================= */

function clearCompareOutput() {
  compareLastResult = null;

  const results = document.getElementById("compareResults");

  const status = document.getElementById("compareStatus");

  const exportButton = document.getElementById("compareExportButton");

  if (results) {
    results.innerHTML = "";
  }

  if (status) {
    status.textContent = "";
    status.className = "compare-status";
  }

  if (exportButton) {
    exportButton.disabled = true;
  }
}

/* =========================================================
   CLEAR ALL
   ========================================================= */

function clearCompare() {
  document.getElementById("compareInputA").value = "";

  document.getElementById("compareInputB").value = "";

  document.getElementById("compareFileA").value = "";

  document.getElementById("compareFileB").value = "";

  document.getElementById("compareFileAName").textContent = "No file selected";

  document.getElementById("compareFileBName").textContent = "No file selected";

  document.getElementById("compareJsonPathA").value = "";

  document.getElementById("compareJsonPathB").value = "";

  document.getElementById("compareCustomDelimiter").value = "";

  document.getElementById("compareCaseInsensitive").checked = false;

  document.getElementById("compareRemoveDuplicates").checked = true;

  document.getElementById("compareTrimValues").checked = true;

  document.getElementById("compareSortResults").checked = true;

  document.getElementById("compareDelimiter").value = "newline";

  compareFiles = {
    a: null,
    b: null,
  };

  compareLastResult = null;

  document.getElementById("compareResults").innerHTML = "";

  document.getElementById("compareStatus").textContent = "";

  document.getElementById("compareExportButton").disabled = true;

  updateCompareInputCount();
}

/* =========================================================
   HTML ESCAPE
   ========================================================= */

function escapeCompareHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
