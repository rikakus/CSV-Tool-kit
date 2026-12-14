/* =========================================
   GOM-52432 SQL GENERATOR
   ========================================= */

const GOM52432 = (() => {
  let csvData = [];
  let csvHeaders = [];
  let currentFileName = "";
  let generatedSQL = "";

  const today = new Date();

  const formattedDate =
    String(today.getMonth() + 1).padStart(2, "0") +
    String(today.getDate()).padStart(2, "0");

  const DEFAULT_TEMPLATE = `select
pc.consignment_id,
pc.consignment_code,
pc.consignment_status,
pc.actual_delivery_date,
pco.shipping_date,
pcf.actual_delivery_flag 
from
pnmo_consignment.pcon_consignment pc
join pnmo_consignment.pcon_consignment_flag pcf on
pcf.consignment_id = pc.consignment_id
join pnmo_consignment.pcon_consignment_operation pco on
pco.consignment_id = pc.consignment_id
where
pc.consignment_id in ({{consignment_ids}});

{{update_queries}}

select
pc.consignment_id,
pc.consignment_code,
pc.consignment_status,
pc.actual_delivery_date,
pco.shipping_date,
pcf.actual_delivery_flag 
from
pnmo_consignment.pcon_consignment pc
join pnmo_consignment.pcon_consignment_flag pcf on
pcf.consignment_id = pc.consignment_id
join pnmo_consignment.pcon_consignment_operation pco on
pco.consignment_id = pc.consignment_id
where
pc.consignment_id in ({{consignment_ids}});`;

  const UPDATE_TEMPLATE = `update pnmo_consignment.pcon_consignment pc
set pc.consignment_status = 'TRADE_COMPLETE'
where pc.consignment_id = {{consignment_id}};

update pnmo_consignment.pcon_consignment pc
set pc.actual_delivery_date = {{apply}}
where pc.consignment_id = {{consignment_id}};

update pnmo_consignment.pcon_consignment_operation pco
set pco.shipping_date = {{apply}}
where pco.consignment_id = {{consignment_id}};

update pnmo_consignment.pcon_consignment_flag pcf
set pcf.actual_delivery_flag = 1
where pcf.consignment_id = {{consignment_id}};`;

  /* =====================================
       RENDER UI
       ===================================== */

  function render() {
    return `
        <div class="sql-generator gom52432">

            <div class="sqlg-card">

                <div class="sqlg-header">
                    <h2>GOM-52432 SQL Generator</h2>
                    <p>
                        Generate consignment update queries from CSV.
                        Enter the Apply date manually and preview the SQL
                        before downloading.
                    </p>
                </div>

                <!-- CSV UPLOAD -->

                <div class="sqlg-section">
                    <h3>1. Upload CSV</h3>

                    <div class="sqlg-upload-area">
                        <input
                            type="file"
                            id="gom52432-file"
                            accept=".csv,text/csv"
                        />

                        <p id="gom52432-file-info">
                            Select a CSV file containing consignment_id.
                        </p>
                    </div>

                    <div
                        class="sqlg-file-summary"
                        id="gom52432-file-summary"
                        style="display:none;"
                    >
                        <div>
                            <span>File</span>
                            <strong id="gom52432-file-name">-</strong>
                        </div>

                        <div>
                            <span>Total Rows</span>
                            <strong id="gom52432-row-count">0</strong>
                        </div>

                        <div>
                            <span>Total Columns</span>
                            <strong id="gom52432-column-count">0</strong>
                        </div>
                    </div>
                </div>

                <!-- APPLY INPUT -->

                <div class="sqlg-section">
                    <h3>2. Apply Value</h3>

                    <div class="sqlg-field">
                        <label for="gom52432-apply">
                            Apply
                        </label>

                        <input
                            type="text"
                            id="gom52432-apply"
                            placeholder="Example: 2026-12-14"
                        />

                        <small>
                            This value will be used for actual_delivery_date
                            and shipping_date in every generated query.
                        </small>
                    </div>
                </div>

                <!-- COLUMN CONFIGURATION -->

                <div class="sqlg-section">
                    <h3>3. Configure CSV Column</h3>

                    <div class="sqlg-column-grid">
                        <div class="sqlg-field">
                            <label for="gom52432-id-column">
                                Consignment ID Column
                            </label>

                            <select id="gom52432-id-column" disabled>
                                <option value="">
                                    Upload CSV first
                                </option>
                            </select>

                            <small>
                                CSV column used to generate UPDATE queries.
                            </small>
                        </div>
                    </div>

                    <div class="sqlg-options">
                        <label>
                            <input
                                type="checkbox"
                                id="gom52432-skip-empty"
                                checked
                            />
                            Skip empty consignment_id
                        </label>

                        <label>
                            <input
                                type="checkbox"
                                id="gom52432-unique"
                            />
                            Remove duplicate consignment_id
                        </label>

                        <label>
                            <input
                                type="checkbox"
                                id="gom52432-escape"
                                checked
                            />
                            Escape SQL single quotes
                        </label>
                    </div>
                </div>

                <!-- OUTPUT FILENAME -->

                <div class="sqlg-section">
                    <h3>4. Output Filename</h3>

                    <div class="sqlg-filename-grid">

                        <div class="sqlg-field">
                            <label for="gom52432-brand">
                                Brand
                            </label>

                            <select id="gom52432-brand">
                                <option value="UQ">UQ</option>
                                <option value="GU">GU</option>
                                <option value="CUSTOM">CUSTOM</option>
                            </select>
                        </div>

                        <div class="sqlg-field">
                            <label for="gom52432-date">
                                Date (MMDD)
                            </label>

                            <input
                                type="text"
                                id="gom52432-date"
                                value="${formattedDate}"
                                maxlength="4"
                            />
                        </div>
                    </div>

                    <div
                        class="sqlg-field"
                        id="gom52432-custom-brand-wrapper"
                        style="display:none;"
                    >
                        <label for="gom52432-custom-brand">
                            Custom Brand
                        </label>

                        <input
                            type="text"
                            id="gom52432-custom-brand"
                            placeholder="Enter brand name"
                        />
                    </div>

                    <div class="sqlg-field">
                        <label for="gom52432-output-name">
                            Output Filename
                        </label>

                        <input
                            type="text"
                            id="gom52432-output-name"
                            readonly
                        />
                    </div>
                </div>

                <!-- SQL TEMPLATE -->

                <div class="sqlg-section">

                    <div class="sqlg-template-header">
                        <div>
                            <h3>5. SQL Template</h3>
                            <p>
                                Customize the SQL output if needed.
                            </p>
                        </div>

                        <button
                            type="button"
                            id="gom52432-reset-template"
                            class="sqlg-secondary-btn"
                        >
                            Reset Template
                        </button>
                    </div>

                    <div class="sqlg-field">
                        <label for="gom52432-template">
                            Main SQL Template
                        </label>

                        <textarea
                            id="gom52432-template"
                            spellcheck="false"
                        >${escapeHTML(DEFAULT_TEMPLATE)}</textarea>
                    </div>

                    <div class="sqlg-field">
                        <label for="gom52432-update-template">
                            Update Query Template
                        </label>

                        <textarea
                            id="gom52432-update-template"
                            spellcheck="false"
                        >${escapeHTML(UPDATE_TEMPLATE)}</textarea>
                    </div>

                    <div class="sqlg-placeholder-box">
                        <strong>Available placeholders</strong>

                        <div class="sqlg-placeholder-list">
                            <code>{{consignment_ids}}</code>
                            <span>All consignment IDs, comma-separated</span>

                            <code>{{consignment_id}}</code>
                            <span>One consignment ID per update block</span>

                            <code>{{apply}}</code>
                            <span>Manually entered Apply value</span>

                            <code>{{update_queries}}</code>
                            <span>All generated UPDATE queries</span>

                            <code>{{count}}</code>
                            <span>Total processed IDs</span>

                            <code>{{name}}</code>
                            <span>Selected brand</span>

                            <code>{{date}}</code>
                            <span>Date in MMDD format</span>

                            <code>{{filename}}</code>
                            <span>Original CSV filename</span>
                        </div>
                    </div>

                </div>

                <!-- ACTIONS -->

                <div class="sqlg-actions">

                    <button
                        type="button"
                        id="gom52432-generate"
                        class="sqlg-primary-btn"
                        disabled
                    >
                        Generate SQL
                    </button>

                    <button
                        type="button"
                        id="gom52432-clear"
                        class="sqlg-secondary-btn"
                    >
                        Clear
                    </button>

                    <button
                        type="button"
                        id="gom52432-download"
                        class="sqlg-download-btn"
                        disabled
                    >
                        Download SQL
                    </button>

                </div>

                <div id="gom52432-message"></div>

            </div>

            <!-- SQL PREVIEW -->

            <div class="sqlg-card">

                <div class="sqlg-preview-header">
                    <div>
                        <h3>6. SQL Preview</h3>
                        <p>Review generated SQL before downloading.</p>
                    </div>

                    <div class="sqlg-preview-actions">
                        <span id="gom52432-preview-count">
                            0 lines
                        </span>

                        <button
                            type="button"
                            id="gom52432-copy"
                            class="sqlg-secondary-btn"
                            disabled
                        >
                            Copy SQL
                        </button>
                    </div>
                </div>

                <div class="sqlg-preview-wrapper">

                    <div
                        class="sqlg-line-numbers"
                        id="gom52432-line-numbers"
                    >
                        <span>1</span>
                    </div>

                    <pre class="sqlg-code-preview"><code
                        id="gom52432-preview-code"
                        class="sqlg-highlight"
                    >-- SQL preview will appear here</code></pre>

                </div>

            </div>

            <!-- CSV PREVIEW -->

            <div class="sqlg-card">

                <h3>CSV Data Preview</h3>

                <div class="sqlg-table-wrapper">
                    <table
                        class="sqlg-table"
                        id="gom52432-data-table"
                    >
                        <thead>
                            <tr>
                                <th>Upload CSV to preview data</th>
                            </tr>
                        </thead>

                        <tbody></tbody>
                    </table>
                </div>

                <p id="gom52432-table-note"></p>

            </div>

        </div>
        `;
  }

  /* =====================================
       ELEMENT HELPER
       ===================================== */

  function get(id) {
    return document.getElementById(`gom52432-${id}`);
  }

  /* =====================================
       HTML ESCAPE
       ===================================== */

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  /* =====================================
       CSV PARSER
       ===================================== */

  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, "");

    const firstLine = text.split(/\r?\n/)[0] || "";
    const delimiters = [",", ";", "\t", "|"];

    let delimiter = ",";
    let maxCount = -1;

    delimiters.forEach((item) => {
      let count = 0;
      let insideQuotes = false;

      for (let i = 0; i < firstLine.length; i++) {
        if (firstLine[i] === '"') {
          if (insideQuotes && firstLine[i + 1] === '"') {
            i++;
          } else {
            insideQuotes = !insideQuotes;
          }
        } else if (firstLine[i] === item && !insideQuotes) {
          count++;
        }
      }

      if (count > maxCount) {
        maxCount = count;
        delimiter = item;
      }
    });

    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const next = text[i + 1];

      if (char === '"') {
        if (insideQuotes && next === '"') {
          value += '"';
          i++;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (char === delimiter && !insideQuotes) {
        row.push(value);
        value = "";
      } else if ((char === "\n" || char === "\r") && !insideQuotes) {
        if (char === "\r" && next === "\n") {
          i++;
        }

        row.push(value);

        if (row.some((cell) => cell.trim() !== "")) {
          rows.push(row);
        }

        row = [];
        value = "";
      } else {
        value += char;
      }
    }

    row.push(value);

    if (row.some((cell) => cell.trim() !== "")) {
      rows.push(row);
    }

    if (rows.length < 2) {
      throw new Error("CSV must contain a header and at least one data row.");
    }

    const headers = rows[0].map((header, index) => {
      return header.trim() || `Column_${index + 1}`;
    });

    const data = rows.slice(1).map((cells) => {
      const object = {};

      headers.forEach((header, index) => {
        object[header] = (cells[index] || "").trim();
      });

      return object;
    });

    return { headers, data };
  }

  /* =====================================
       FILE UPLOAD
       ===================================== */

  function handleFileUpload(file) {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      showMessage("Please upload a CSV file.", "error");
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const parsed = parseCSV(event.target.result);

        csvHeaders = parsed.headers;
        csvData = parsed.data;
        currentFileName = file.name;

        updateFileInfo();
        populateColumnOptions();
        renderDataPreview();
        detectBrand();

        get("generate").disabled = false;

        clearPreview();

        showMessage(
          `CSV loaded successfully. ${csvData.length} rows found.`,
          "success",
        );
      } catch (error) {
        csvData = [];
        csvHeaders = [];

        get("generate").disabled = true;

        showMessage(error.message, "error");
      }
    };

    reader.onerror = () => {
      showMessage("Failed to read CSV file.", "error");
    };

    reader.readAsText(file);
  }

  /* =====================================
       FILE INFORMATION
       ===================================== */

  function updateFileInfo() {
    get("file-info").textContent = currentFileName;

    get("file-summary").style.display = "grid";

    get("file-name").textContent = currentFileName;
    get("row-count").textContent = csvData.length;
    get("column-count").textContent = csvHeaders.length;
  }

  /* =====================================
       COLUMN SELECTOR
       ===================================== */

  function populateColumnOptions() {
    const select = get("id-column");

    select.innerHTML = "";

    csvHeaders.forEach((header) => {
      const option = document.createElement("option");

      option.value = header;
      option.textContent = header;

      select.appendChild(option);
    });

    select.disabled = false;

    const detected = csvHeaders.find(
      (header) => header.toLowerCase() === "consignment_id",
    );

    if (detected) {
      select.value = detected;
    }
  }

  /* =====================================
       BRAND DETECTION
       ===================================== */

  function detectBrand() {
    const filename = currentFileName.toUpperCase();

    if (filename.includes("UQ")) {
      get("brand").value = "UQ";
    } else if (filename.includes("GU")) {
      get("brand").value = "GU";
    }

    updateCustomBrandVisibility();
  }

  function getBrand() {
    if (get("brand").value === "CUSTOM") {
      return get("custom-brand").value.trim() || "CUSTOM";
    }

    return get("brand").value;
  }

  function updateCustomBrandVisibility() {
    const isCustom = get("brand").value === "CUSTOM";

    get("custom-brand-wrapper").style.display = isCustom ? "block" : "none";

    updateOutputName();
  }

  /* =====================================
       OUTPUT FILENAME
       ===================================== */

  function updateOutputName() {
    const brand = getBrand();
    const date = get("date").value.trim() || formattedDate;

    get("output-name").value = `${brand}-OMS-GOM-52432-${date}.sql`;
  }

  /* =====================================
       SQL VALUE FORMAT
       ===================================== */

  function formatSQLValue(value) {
    let result = String(value);

    if (get("escape").checked) {
      result = result.replace(/'/g, "''");
    }

    return `'${result}'`;
  }

  /* =====================================
       PREPARE DATA
       ===================================== */

  function prepareData() {
    const column = get("id-column").value;

    if (!column) {
      throw new Error("Please select a consignment_id column.");
    }

    const skipEmpty = get("skip-empty").checked;

    let ids = csvData
      .map((row) => String(row[column] || "").trim())
      .filter((value) => {
        return skipEmpty ? value !== "" : true;
      });

    if (get("unique").checked) {
      ids = [...new Set(ids)];
    }

    if (ids.length === 0) {
      throw new Error("No consignment_id values found.");
    }

    return ids;
  }

  /* =====================================
       GENERATE UPDATE QUERIES
       ===================================== */

  function generateUpdateQueries(ids, applyValue) {
    const template = get("update-template").value;

    if (!template.trim()) {
      throw new Error("Update query template cannot be empty.");
    }

    return ids
      .map((id) => {
        const replacements = {
          "{{consignment_id}}": formatSQLValue(id),
          "{{apply}}": formatSQLValue(applyValue),
        };

        return template.replace(
          /\{\{consignment_id\}\}|\{\{apply\}\}/g,
          (placeholder) => replacements[placeholder],
        );
      })
      .join("\n\n");
  }

  /* =====================================
       GENERATE SQL
       ===================================== */

  function generate() {
    try {
      if (!csvData.length) {
        throw new Error("Please upload a CSV file first.");
      }

      const applyValue = get("apply").value.trim();

      if (!applyValue) {
        throw new Error("Please enter the Apply value.");
      }

      const ids = prepareData();

      const updateQueries = generateUpdateQueries(ids, applyValue);

      const template = get("template").value;

      if (!template.trim()) {
        throw new Error("Main SQL template cannot be empty.");
      }

      const replacements = {
        "{{consignment_ids}}": ids.map(formatSQLValue).join(", "),

        "{{update_queries}}": updateQueries,

        "{{count}}": String(ids.length),

        "{{apply}}": formatSQLValue(applyValue),

        "{{name}}": getBrand(),

        "{{date}}": get("date").value.trim() || formattedDate,

        "{{filename}}": currentFileName,
      };

      generatedSQL = template.replace(
        /\{\{consignment_ids\}\}|\{\{update_queries\}\}|\{\{count\}\}|\{\{apply\}\}|\{\{name\}\}|\{\{date\}\}|\{\{filename\}\}/g,
        (placeholder) => replacements[placeholder],
      );

      updatePreview();

      get("download").disabled = false;
      get("copy").disabled = false;

      showMessage(
        `SQL generated successfully. ${ids.length} consignment IDs processed.`,
        "success",
      );
    } catch (error) {
      showMessage(error.message, "error");
    }
  }

  /* =====================================
       SQL SYNTAX HIGHLIGHT
       ===================================== */

  function highlightSQL(sql) {
    const regex =
      /(--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:\\.|[^"])*"|`[^`]*`|\b(?:SELECT|FROM|WHERE|UPDATE|SET|INSERT|INTO|VALUES|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|NULL|IS|IN|AS|ORDER|BY|GROUP|HAVING|LIMIT|DISTINCT|CASE|WHEN|THEN|ELSE|END|BEGIN|COMMIT|ROLLBACK|CREATE|ALTER|TABLE|DROP|INDEX|LIKE|BETWEEN|EXISTS|UNION|ALL|ASC|DESC|COUNT|MAX|MIN|SUM|AVG)\b|\b\d+\b)/gi;

    let result = "";
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(sql)) !== null) {
      result += escapeHTML(sql.slice(lastIndex, match.index));

      const token = match[0];
      let className = "sqlg-token-default";

      if (token.startsWith("--") || token.startsWith("/*")) {
        className = "sqlg-token-comment";
      } else if (
        token.startsWith("'") ||
        token.startsWith('"') ||
        token.startsWith("`")
      ) {
        className = "sqlg-token-string";
      } else if (/^\d+$/.test(token)) {
        className = "sqlg-token-number";
      } else {
        className = "sqlg-token-keyword";
      }

      result += `<span class="${className}">${escapeHTML(token)}</span>`;

      lastIndex = regex.lastIndex;
    }

    result += escapeHTML(sql.slice(lastIndex));

    return result;
  }

  /* =====================================
       SQL PREVIEW
       ===================================== */

  function updatePreview() {
    const lines = generatedSQL.split("\n");

    get("preview-code").innerHTML = highlightSQL(generatedSQL);

    get("preview-count").textContent =
      `${lines.length} lines | ${generatedSQL.length} characters`;

    get("line-numbers").innerHTML = lines
      .map((_, index) => `<span>${index + 1}</span>`)
      .join("");

    const preview = document.querySelector(".gom52432 .sqlg-code-preview");

    if (preview) {
      preview.scrollTop = 0;
      preview.scrollLeft = 0;
    }
  }

  function clearPreview() {
    generatedSQL = "";

    get("preview-code").textContent = "-- SQL preview will appear here";

    get("preview-count").textContent = "0 lines";

    get("line-numbers").innerHTML = "<span>1</span>";

    get("download").disabled = true;
    get("copy").disabled = true;
  }

  /* =====================================
       DOWNLOAD SQL
       ===================================== */

  function downloadSQL() {
    if (!generatedSQL) return;

    const filename = get("output-name").value.trim() || "GOM-52432.sql";

    const blob = new Blob([generatedSQL], { type: "text/plain;charset=utf-8" });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showMessage(`Downloaded ${filename}`, "success");
  }

  /* =====================================
       COPY SQL
       ===================================== */

  async function copySQL() {
    if (!generatedSQL) return;

    try {
      await navigator.clipboard.writeText(generatedSQL);

      showMessage("SQL copied to clipboard.", "success");
    } catch (error) {
      showMessage(
        "Clipboard access failed. Copy SQL manually from preview.",
        "error",
      );
    }
  }

  /* =====================================
       CSV DATA PREVIEW
       ===================================== */

  function renderDataPreview() {
    const table = get("data-table");
    const note = get("table-note");

    note.textContent = "";

    const previewRows = csvData.slice(0, 10);

    let html = `
            <thead>
                <tr>
                    ${csvHeaders
                      .map((header) => `<th>${escapeHTML(header)}</th>`)
                      .join("")}
                </tr>
            </thead>
            <tbody>
        `;

    previewRows.forEach((row) => {
      html += "<tr>";

      csvHeaders.forEach((header) => {
        html += `<td>${escapeHTML(row[header] || "")}</td>`;
      });

      html += "</tr>";
    });

    html += "</tbody>";

    table.innerHTML = html;

    if (csvData.length > 10) {
      note.textContent = `Showing 10 of ${csvData.length} rows.`;
    }
  }

  /* =====================================
       MESSAGE
       ===================================== */

  function showMessage(message, type = "info") {
    const element = get("message");

    element.className = `sqlg-message ${type}`;
    element.textContent = message;
  }

  /* =====================================
       CLEAR
       ===================================== */

  function clear() {
    csvData = [];
    csvHeaders = [];
    currentFileName = "";
    generatedSQL = "";

    get("file").value = "";

    get("file-info").textContent =
      "Select a CSV file containing consignment_id.";

    get("file-summary").style.display = "none";

    get("id-column").innerHTML = '<option value="">Upload CSV first</option>';

    get("id-column").disabled = true;

    get("apply").value = "";

    get("brand").value = "UQ";
    get("date").value = formattedDate;

    get("skip-empty").checked = true;
    get("unique").checked = false;
    get("escape").checked = true;

    get("template").value = DEFAULT_TEMPLATE;
    get("update-template").value = UPDATE_TEMPLATE;

    get("data-table").innerHTML = `
            <thead>
                <tr><th>Upload CSV to preview data</th></tr>
            </thead>
            <tbody></tbody>
        `;

    get("table-note").textContent = "";

    get("generate").disabled = true;

    get("custom-brand-wrapper").style.display = "none";

    updateOutputName();
    clearPreview();

    showMessage("", "info");
  }

  /* =====================================
       EVENT LISTENERS
       ===================================== */

  function init() {
    const root = document.querySelector(".gom52432");

    if (!root || root.dataset.initialized === "true") {
      return;
    }

    root.dataset.initialized = "true";

    get("file").addEventListener("change", (event) => {
      handleFileUpload(event.target.files[0]);
    });

    get("generate").addEventListener("click", generate);

    get("download").addEventListener("click", downloadSQL);

    get("copy").addEventListener("click", copySQL);

    get("clear").addEventListener("click", clear);

    get("brand").addEventListener("change", updateCustomBrandVisibility);

    ["date", "custom-brand"].forEach((id) => {
      get(id).addEventListener("input", updateOutputName);
    });

    get("reset-template").addEventListener("click", () => {
      get("template").value = DEFAULT_TEMPLATE;
      get("update-template").value = UPDATE_TEMPLATE;

      clearPreview();

      showMessage("Templates restored to default.", "success");
    });

    [
      "apply",
      "id-column",
      "skip-empty",
      "unique",
      "escape",
      "template",
      "update-template",
    ].forEach((id) => {
      get(id).addEventListener("input", clearPreview);
      get(id).addEventListener("change", clearPreview);
    });

    updateOutputName();
  }

  return {
    render,
    init,
  };
})();

/* =========================================
   PUBLIC FUNCTIONS FOR ROUTER
   ========================================= */

function renderGOM52432() {
  return GOM52432.render();
}

function initGOM52432() {
  GOM52432.init();
}
