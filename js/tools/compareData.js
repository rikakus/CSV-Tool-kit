/* =========================================================
   COMPARE DATA
   SPU JSON vs MULTIPLE EXCEL FILES

   Features:
   - Upload or paste SPU JSON
   - Upload multiple Excel files
   - Read first worksheet, column A
   - Skip Excel rows 1 and 2
   - Accept digits-only integer codes
   - Compare each Excel file against SPU
   - Compare Excel files against one another
   - Detect duplicate values
   - Export results to Excel

   Dependency:
   SheetJS (XLSX)
   ========================================================= */

/* =========================================================
   STATE
   ========================================================= */

let compareDataJsonFile = null;
let compareDataExcelFiles = [];
let compareDataLastResult = null;

/* =========================================================
   RENDER UI
   ========================================================= */

function renderCompareData() {
  return `
        <div class="card">
            <h2>Compare Data</h2>

            <p class="description">
                Compare omsProductCode from SPU JSON against multiple
                Excel files. Excel data is read from column A,
                starting at row 3.
            </p>

            <!-- SPU JSON FILE -->
            <div class="form-group">
                <label for="compareDataJsonFile">
                    SPU JSON File
                </label>

                <input
                    type="file"
                    id="compareDataJsonFile"
                    accept=".json,application/json"
                >

                <div
                    id="compareDataJsonFileInfo"
                    class="file-info"
                >
                    No file selected
                </div>
            </div>

            <!-- SPU JSON TEXT -->
            <div class="form-group">
                <label for="compareDataJsonText">
                    Or Paste SPU JSON
                </label>

                <textarea
                    id="compareDataJsonText"
                    rows="8"
                    placeholder='[{"omsProductCode":"123456"},{"omsProductCode":"789012"}]'
                ></textarea>
            </div>

            <!-- EXCEL FILES -->
            <div class="form-group">
                <label for="compareDataExcelFiles">
                    Excel Files
                </label>

                <input
                    type="file"
                    id="compareDataExcelFiles"
                    accept=".xlsx,.xls,.xlsm"
                    multiple
                >

                <div
                    id="compareDataExcelFilesInfo"
                    class="file-info"
                >
                    No files selected
                </div>

                <p class="description">
                    Multiple Excel files are supported.
                    Only the first worksheet and column A are read.
                    Rows 1 and 2 are skipped.
                    Only integer codes containing digits are included.
                </p>
            </div>

            <!-- ACTIONS -->
            <div class="actions">
                <button
                    type="button"
                    id="compareDataProcessButton"
                    disabled
                >
                    Compare Data
                </button>

                <button
                    type="button"
                    id="compareDataExportButton"
                    class="button-secondary"
                    disabled
                >
                    Export to Excel
                </button>

                <button
                    type="button"
                    id="compareDataClearButton"
                    class="button-secondary"
                >
                    Clear
                </button>
            </div>

            <!-- STATUS -->
            <div
                id="compareDataStatus"
                class="compare-data-status"
                aria-live="polite"
            ></div>

            <!-- RESULTS -->
            <div
                id="compareDataResults"
                class="compare-data-results"
            ></div>
        </div>
    `;
}

/* =========================================================
   INITIALIZE
   ========================================================= */

function initCompareData() {
  compareDataJsonFile = null;
  compareDataExcelFiles = [];
  compareDataLastResult = null;

  const jsonInput = document.getElementById("compareDataJsonFile");

  const jsonText = document.getElementById("compareDataJsonText");

  const excelInput = document.getElementById("compareDataExcelFiles");

  const processButton = document.getElementById("compareDataProcessButton");

  const exportButton = document.getElementById("compareDataExportButton");

  const clearButton = document.getElementById("compareDataClearButton");

  if (
    !jsonInput ||
    !jsonText ||
    !excelInput ||
    !processButton ||
    !exportButton ||
    !clearButton
  ) {
    console.error("Compare Data: Required HTML elements were not found.");

    return;
  }

  /* JSON FILE CHANGE */
  jsonInput.addEventListener("change", function () {
    compareDataJsonFile = this.files[0] || null;

    if (compareDataJsonFile) {
      jsonText.value = "";

      document.getElementById("compareDataJsonFileInfo").textContent =
        compareDataJsonFile.name;
    } else {
      document.getElementById("compareDataJsonFileInfo").textContent =
        "No file selected";
    }

    clearCompareDataOutput();
    updateCompareDataButton();
  });

  /* JSON TEXT CHANGE */
  jsonText.addEventListener("input", function () {
    if (this.value.trim()) {
      jsonInput.value = "";
      compareDataJsonFile = null;

      document.getElementById("compareDataJsonFileInfo").textContent =
        "Using pasted JSON";
    } else {
      document.getElementById("compareDataJsonFileInfo").textContent =
        "No file selected";
    }

    clearCompareDataOutput();
    updateCompareDataButton();
  });

  /* EXCEL FILE CHANGE */
  excelInput.addEventListener("change", function () {
    compareDataExcelFiles = Array.from(this.files || []);

    document.getElementById("compareDataExcelFilesInfo").textContent =
      compareDataExcelFiles.length
        ? compareDataExcelFiles.map((file) => file.name).join(", ")
        : "No files selected";

    clearCompareDataOutput();
    updateCompareDataButton();
  });

  /* BUTTON EVENTS */
  processButton.addEventListener("click", processCompareData);

  exportButton.addEventListener("click", exportCompareData);

  clearButton.addEventListener("click", clearCompareData);

  updateCompareDataButton();
}

/* =========================================================
   BUTTON STATE
   ========================================================= */

function updateCompareDataButton() {
  const processButton = document.getElementById("compareDataProcessButton");

  if (!processButton) return;

  const jsonText = document.getElementById("compareDataJsonText");

  const hasJson =
    Boolean(compareDataJsonFile) || Boolean(jsonText && jsonText.value.trim());

  const hasExcel = compareDataExcelFiles.length > 0;

  processButton.disabled = !hasJson || !hasExcel;
}

/* =========================================================
   JSON INPUT
   ========================================================= */

async function readCompareDataJson() {
  const jsonText = document.getElementById("compareDataJsonText");

  const pastedJson = jsonText ? jsonText.value.trim() : "";

  if (pastedJson) {
    return JSON.parse(pastedJson);
  }

  if (compareDataJsonFile) {
    const content = await compareDataJsonFile.text();

    return JSON.parse(content);
  }

  throw new Error("Please upload or paste the SPU JSON first.");
}

/* =========================================================
   NORMALIZE CODE
   ========================================================= */

function normalizeCompareDataCode(value) {
  if (value === null || value === undefined) {
    return null;
  }

  const code = String(value).trim();

  if (!/^\d+$/.test(code)) {
    return null;
  }

  return code;
}

/* =========================================================
   EXTRACT SPU CODES
   ========================================================= */

function getCompareDataSpuCodes(json) {
  if (!Array.isArray(json)) {
    throw new Error("SPU JSON must contain an array of objects.");
  }

  const codes = new Set();
  let ignored = 0;

  json.forEach((item) => {
    const code = normalizeCompareDataCode(item?.omsProductCode);

    if (code !== null) {
      codes.add(code);
    } else {
      ignored++;
    }
  });

  return {
    codes,
    totalRows: json.length,
    ignored,
  };
}

/* =========================================================
   EXTRACT EXCEL CELL VALUE
   ========================================================= */

function getCompareDataExcelCode(cell) {
  if (!cell || cell.v === null || cell.v === undefined || cell.v === "") {
    return null;
  }

  /*
   * Numeric Excel cells:
   * Prefer formatted display values to preserve leading zeros
   * when Excel uses a custom number format such as 000000.
   */
  if (typeof cell.v === "number") {
    if (!Number.isFinite(cell.v) || !Number.isInteger(cell.v) || cell.v < 0) {
      return null;
    }

    if (typeof cell.w === "string" && /^\d+$/.test(cell.w.trim())) {
      return cell.w.trim();
    }

    return String(cell.v);
  }

  /*
   * Text Excel cells:
   * Accept only digits.
   */
  return normalizeCompareDataCode(cell.v);
}

/* =========================================================
   READ EXCEL FILE
   ========================================================= */

async function readCompareDataExcel(file, fileIndex) {
  if (typeof XLSX === "undefined") {
    throw new Error(
      "SheetJS library is not loaded. Please load XLSX before compare-data.js.",
    );
  }

  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: "array",
    cellText: true,
    cellNF: true,
    cellDates: false,
  });

  if (!workbook.SheetNames.length) {
    throw new Error(`No worksheet found in ${file.name}.`);
  }

  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  const values = new Set();
  const seen = new Set();
  const duplicates = new Set();

  let ignored = 0;
  let totalRows = 0;

  if (!worksheet || !worksheet["!ref"]) {
    return {
      id: fileIndex,
      name: file.name,
      sheetName,
      values,
      duplicates,
      ignored,
      totalRows,
    };
  }

  const range = XLSX.utils.decode_range(worksheet["!ref"]);

  /*
   * Excel row 1 = index 0
   * Excel row 2 = index 1
   * Excel row 3 = index 2
   *
   * Start reading from row 3.
   * Read column A only.
   */
  for (let row = Math.max(range.s.r, 2); row <= range.e.r; row++) {
    const cellAddress = XLSX.utils.encode_cell({
      r: row,
      c: 0,
    });

    const cell = worksheet[cellAddress];

    totalRows++;

    const code = getCompareDataExcelCode(cell);

    if (code === null) {
      ignored++;
      continue;
    }

    if (seen.has(code)) {
      duplicates.add(code);
    }

    seen.add(code);
    values.add(code);
  }

  return {
    id: fileIndex,
    name: file.name,
    sheetName,
    values,
    duplicates,
    ignored,
    totalRows,
  };
}

/* =========================================================
   COMPARISON HELPERS
   ========================================================= */

function compareDataDifference(firstSet, secondSet) {
  return Array.from(firstSet)
    .filter((value) => !secondSet.has(value))
    .sort(compareDataSortValues);
}

function compareDataIntersection(firstSet, secondSet) {
  return Array.from(firstSet)
    .filter((value) => secondSet.has(value))
    .sort(compareDataSortValues);
}

function compareDataSortValues(a, b) {
  return a.localeCompare(b, undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

function compareDataStatus(missing, extra) {
  if (missing.length === 0 && extra.length === 0) {
    return {
      label: "SAME",
      className: "success",
    };
  }

  if (missing.length > 0 && extra.length > 0) {
    return {
      label: "MISSING & EXTRA",
      className: "warning",
    };
  }

  if (missing.length > 0) {
    return {
      label: "MISSING",
      className: "error",
    };
  }

  return {
    label: "EXTRA",
    className: "warning",
  };
}

/* =========================================================
   MAIN PROCESS
   ========================================================= */

async function processCompareData() {
  if (
    !compareDataExcelFiles.length ||
    (!compareDataJsonFile &&
      !document.getElementById("compareDataJsonText")?.value.trim())
  ) {
    return;
  }

  const processButton = document.getElementById("compareDataProcessButton");

  const exportButton = document.getElementById("compareDataExportButton");

  const status = document.getElementById("compareDataStatus");

  const results = document.getElementById("compareDataResults");

  processButton.disabled = true;
  exportButton.disabled = true;

  processButton.textContent = "Processing...";

  status.textContent = "Reading SPU JSON...";

  results.innerHTML = "";

  try {
    /* READ SPU JSON */
    const json = await readCompareDataJson();

    const spuData = getCompareDataSpuCodes(json);
    const spuSet = spuData.codes;

    /* READ ALL EXCEL FILES */
    const excelData = [];

    for (let index = 0; index < compareDataExcelFiles.length; index++) {
      status.textContent = `Reading Excel ${index + 1} of ${compareDataExcelFiles.length}...`;

      const fileData = await readCompareDataExcel(
        compareDataExcelFiles[index],
        index,
      );

      excelData.push(fileData);
    }

    /* COMBINE ALL EXCEL VALUES */
    const allExcelValues = new Set();

    excelData.forEach((file) => {
      file.values.forEach((value) => {
        allExcelValues.add(value);
      });
    });

    /* SPU VS EACH EXCEL */
    const perFile = excelData.map((file) => {
      const missing = compareDataDifference(spuSet, file.values);

      const extra = compareDataDifference(file.values, spuSet);

      const matched = compareDataIntersection(spuSet, file.values);

      return {
        ...file,
        missing,
        extra,
        matched,
        status: compareDataStatus(missing, extra),
      };
    });

    /* EXCEL VS OTHER EXCEL FILES */
    const crossFile = excelData.map((file) => {
      const otherValues = new Set();

      excelData.forEach((otherFile) => {
        if (otherFile.id === file.id) {
          return;
        }

        otherFile.values.forEach((value) => {
          otherValues.add(value);
        });
      });

      return {
        id: file.id,
        name: file.name,
        total: file.values.size,

        only: compareDataDifference(file.values, otherValues),

        overlap: compareDataIntersection(file.values, otherValues),
      };
    });

    /* SPU MISSING FROM ALL EXCEL FILES */
    const spuMissingEverywhere = compareDataDifference(spuSet, allExcelValues);

    /* SAVE RESULT */
    compareDataLastResult = {
      generatedAt: new Date(),

      spuData,
      spuSet,

      excelData,
      allExcelValues,

      perFile,
      crossFile,

      spuMissingEverywhere,
    };

    /* DISPLAY RESULT */
    renderCompareDataResults(compareDataLastResult);

    status.innerHTML = `
            <div class="compare-data-success">
                Comparison completed successfully.
                <br>
                ${spuSet.size.toLocaleString()} unique SPU codes
                and ${excelData.length.toLocaleString()} Excel file(s)
                processed.
            </div>
        `;

    exportButton.disabled = false;
  } catch (error) {
    console.error("Compare Data Error:", error);

    status.innerHTML = `
            <div class="compare-data-error">
                ${escapeCompareDataHtml(error.message)}
            </div>
        `;
  } finally {
    processButton.textContent = "Compare Data";

    updateCompareDataButton();
  }
}

/* =========================================================
   RENDER RESULTS
   ========================================================= */

function renderCompareDataResults(result) {
  const container = document.getElementById("compareDataResults");

  if (!container) return;

  /* SUMMARY TABLE */
  const summaryRows = result.perFile
    .map(
      (file) => `
        <tr>
            <td>
                ${escapeCompareDataHtml(file.name)}
                <div class="description">
                    ${escapeCompareDataHtml(file.sheetName)}
                </div>
            </td>

            <td>${file.values.size.toLocaleString()}</td>
            <td>${file.missing.length.toLocaleString()}</td>
            <td>${file.extra.length.toLocaleString()}</td>
            <td>${file.matched.length.toLocaleString()}</td>

            <td>
                <span class="compare-data-badge ${file.status.className}">
                    ${file.status.label}
                </span>
            </td>
        </tr>
    `,
    )
    .join("");

  /* CROSS FILE TABLE */
  const crossRows = result.crossFile
    .map(
      (file) => `
        <tr>
            <td>${escapeCompareDataHtml(file.name)}</td>
            <td>${file.total.toLocaleString()}</td>
            <td>${file.only.length.toLocaleString()}</td>
            <td>${file.overlap.length.toLocaleString()}</td>
        </tr>
    `,
    )
    .join("");

  /* DETAIL SECTIONS */
  const detailSections = [];

  detailSections.push(
    renderCompareDataDetail(
      "SPU Missing from All Excel Files",
      result.spuMissingEverywhere,
    ),
  );

  result.perFile.forEach((file) => {
    const cross = result.crossFile.find((item) => item.id === file.id);

    detailSections.push(
      renderCompareDataDetail(`${file.name} - Missing vs SPU`, file.missing),
    );

    detailSections.push(
      renderCompareDataDetail(`${file.name} - Extra vs SPU`, file.extra),
    );

    detailSections.push(
      renderCompareDataDetail(`${file.name} - Match with SPU`, file.matched),
    );

    detailSections.push(
      renderCompareDataDetail(`${file.name} - Only in This File`, cross.only),
    );

    detailSections.push(
      renderCompareDataDetail(
        `${file.name} - Overlap with Other Files`,
        cross.overlap,
      ),
    );

    detailSections.push(
      renderCompareDataDetail(
        `${file.name} - Duplicate Values`,
        Array.from(file.duplicates),
      ),
    );
  });

  /* RENDER HTML */
  container.innerHTML = `
        <div class="compare-data-section">

            <h3>Summary vs SPU</h3>

            <div class="compare-data-metrics">

                <div class="compare-data-metric">
                    <strong>
                        ${result.spuSet.size.toLocaleString()}
                    </strong>
                    <span>Unique SPU Codes</span>
                </div>

                <div class="compare-data-metric">
                    <strong>
                        ${result.excelData.length.toLocaleString()}
                    </strong>
                    <span>Excel Files</span>
                </div>

                <div class="compare-data-metric">
                    <strong>
                        ${result.allExcelValues.size.toLocaleString()}
                    </strong>
                    <span>Combined Excel Values</span>
                </div>

                <div class="compare-data-metric">
                    <strong>
                        ${result.spuMissingEverywhere.length.toLocaleString()}
                    </strong>
                    <span>Missing from All Excel Files</span>
                </div>

            </div>

            <div class="compare-data-table-wrap">

                <table class="compare-data-table">
                    <thead>
                        <tr>
                            <th>Excel File</th>
                            <th>Unique Values</th>
                            <th>Missing</th>
                            <th>Extra</th>
                            <th>Match</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${summaryRows}
                    </tbody>
                </table>

            </div>

        </div>


        <div class="compare-data-section">

            <h3>Excel vs Other Excel Files</h3>

            <p class="description">
                Only in This File means the value does not exist
                in any other uploaded Excel file.

                Overlap means the value exists in at least
                one other uploaded Excel file.
            </p>

            <div class="compare-data-table-wrap">

                <table class="compare-data-table">
                    <thead>
                        <tr>
                            <th>Excel File</th>
                            <th>Unique Values</th>
                            <th>Only in This File</th>
                            <th>Overlap</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${crossRows}
                    </tbody>
                </table>

            </div>

        </div>


        <div class="compare-data-section">

            <h3>Comparison Details</h3>

            ${detailSections.join("")}

        </div>
    `;
}

/* =========================================================
   DETAIL RENDERER
   ========================================================= */

function renderCompareDataDetail(title, values) {
  const previewLimit = 100;

  const preview = values.slice(0, previewLimit);

  const content = preview.length
    ? preview.map((value) => escapeCompareDataHtml(value)).join(", ")
    : '<span class="description">No data</span>';

  const note =
    values.length > previewLimit
      ? `
            <p class="description">
                Showing first ${previewLimit} of
                ${values.length.toLocaleString()} values.
                All values are included in the Excel export.
            </p>
        `
      : "";

  return `
        <details class="compare-data-detail">

            <summary>
                ${escapeCompareDataHtml(title)}
                (${values.length.toLocaleString()})
            </summary>

            <div class="compare-data-detail-content">
                ${content}
                ${note}
            </div>

        </details>
    `;
}

/* =========================================================
   EXPORT TO EXCEL
   ========================================================= */

function exportCompareData() {
  if (!compareDataLastResult) {
    return;
  }

  if (typeof XLSX === "undefined") {
    alert("SheetJS library is not available.");

    return;
  }

  const result = compareDataLastResult;
  const workbook = XLSX.utils.book_new();

  const usedSheetNames = new Set();

  /*
   * Create worksheet with unique sheet name.
   * Excel worksheet names must not exceed 31 characters.
   */
  function addSheet(sheetName, rows) {
    let safeName = String(sheetName)
      .replace(/[\\/?*[\]:]/g, "_")
      .substring(0, 31);

    if (!safeName) {
      safeName = "Sheet";
    }

    const baseName = safeName;
    let counter = 1;

    while (usedSheetNames.has(safeName.toLowerCase())) {
      const suffix = `_${counter++}`;

      safeName = baseName.substring(0, 31 - suffix.length) + suffix;
    }

    usedSheetNames.add(safeName.toLowerCase());

    const worksheet = XLSX.utils.aoa_to_sheet(rows);

    worksheet["!cols"] = [
      { wch: 32 },
      { wch: 24 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, safeName);
  }

  /* SUMMARY */
  addSheet("Summary", [
    [
      "Excel File",
      "Worksheet",
      "Unique Values",
      "Missing vs SPU",
      "Extra vs SPU",
      "Match vs SPU",
      "Duplicates",
    ],

    ...result.perFile.map((file) => [
      file.name,
      file.sheetName,
      file.values.size,
      file.missing.length,
      file.extra.length,
      file.matched.length,
      file.duplicates.size,
    ]),
  ]);

  /* EXCEL COMPARISON */
  addSheet("Excel Comparison", [
    [
      "Excel File",
      "Unique Values",
      "Only in This File",
      "Overlap with Other Files",
    ],

    ...result.crossFile.map((file) => [
      file.name,
      file.total,
      file.only.length,
      file.overlap.length,
    ]),
  ]);

  /* SPU MISSING FROM ALL */
  addSheet("SPU Missing All", [
    ["omsProductCode"],

    ...result.spuMissingEverywhere.map((value) => [value]),
  ]);

  /* PER FILE DETAILS */
  result.perFile.forEach((file) => {
    const cross = result.crossFile.find((item) => item.id === file.id);

    const prefix = createCompareDataSheetPrefix(file.name, file.id);

    addSheet(`${prefix}_Missing`, [
      ["omsProductCode"],

      ...file.missing.map((value) => [value]),
    ]);

    addSheet(`${prefix}_Extra`, [
      ["Excel Value"],

      ...file.extra.map((value) => [value]),
    ]);

    addSheet(`${prefix}_Match`, [
      ["Matched Value"],

      ...file.matched.map((value) => [value]),
    ]);

    addSheet(`${prefix}_Only`, [
      ["Only in This Excel File"],

      ...cross.only.map((value) => [value]),
    ]);

    addSheet(`${prefix}_Overlap`, [
      ["Overlapping Value"],

      ...cross.overlap.map((value) => [value]),
    ]);

    addSheet(`${prefix}_Duplicate`, [
      ["Duplicate Value"],

      ...Array.from(file.duplicates).map((value) => [value]),
    ]);
  });

  /* EXPORT FILE */
  XLSX.writeFile(workbook, "Compare_Data_Result.xlsx");
}

/* =========================================================
   CREATE SAFE SHEET PREFIX
   ========================================================= */

function createCompareDataSheetPrefix(filename, index) {
  const name = filename
    .replace(/\.[^.]+$/, "")
    .replace(/[\\/?*[\]:]/g, "_")
    .replace(/^'+|'+$/g, "")
    .substring(0, 17);

  return `${name}_${index + 1}`;
}

/* =========================================================
   CLEAR OUTPUT
   ========================================================= */

function clearCompareDataOutput() {
  compareDataLastResult = null;

  const status = document.getElementById("compareDataStatus");

  const results = document.getElementById("compareDataResults");

  const exportButton = document.getElementById("compareDataExportButton");

  if (status) {
    status.innerHTML = "";
  }

  if (results) {
    results.innerHTML = "";
  }

  if (exportButton) {
    exportButton.disabled = true;
  }
}

/* =========================================================
   CLEAR ALL
   ========================================================= */

function clearCompareData() {
  const jsonInput = document.getElementById("compareDataJsonFile");

  const jsonText = document.getElementById("compareDataJsonText");

  const excelInput = document.getElementById("compareDataExcelFiles");

  if (jsonInput) {
    jsonInput.value = "";
  }

  if (jsonText) {
    jsonText.value = "";
  }

  if (excelInput) {
    excelInput.value = "";
  }

  compareDataJsonFile = null;
  compareDataExcelFiles = [];
  compareDataLastResult = null;

  const jsonInfo = document.getElementById("compareDataJsonFileInfo");

  const excelInfo = document.getElementById("compareDataExcelFilesInfo");

  const status = document.getElementById("compareDataStatus");

  const results = document.getElementById("compareDataResults");

  const exportButton = document.getElementById("compareDataExportButton");

  if (jsonInfo) {
    jsonInfo.textContent = "No file selected";
  }

  if (excelInfo) {
    excelInfo.textContent = "No files selected";
  }

  if (status) {
    status.innerHTML = "";
  }

  if (results) {
    results.innerHTML = "";
  }

  if (exportButton) {
    exportButton.disabled = true;
  }

  updateCompareDataButton();
}

/* =========================================================
   HTML ESCAPE
   ========================================================= */

function escapeCompareDataHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
