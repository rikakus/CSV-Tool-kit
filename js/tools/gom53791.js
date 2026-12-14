/* =========================================
   CSV TO SQL GENERATOR
   ========================================= */

const SQLGenerator = (() => {
  let csvData = [];
  let csvHeaders = [];
  let currentFileName = "";
  let generatedSQL = "";

  const today = new Date();

  const formattedDate =
    String(today.getMonth() + 1).padStart(2, "0") +
    String(today.getDate()).padStart(2, "0");

  /* =====================================
       RENDER UI
       ===================================== */

  function render() {
    return `
        <div class="sql-generator">

            <div class="sqlg-card">
                <div class="sqlg-header">
                    <h2>CSV to SQL Generator</h2>
                    <p>
                        Generate SQL queries from CSV files.
                        Upload your CSV, configure columns and query templates,
                        then preview and download the result.
                    </p>
                </div>

                <div class="sqlg-section">
                    <h3>1. Upload CSV</h3>

                    <div class="sqlg-upload-area">
                        <input
                            type="file"
                            id="sqlg-file"
                            accept=".csv,text/csv"
                        />

                        <p id="sqlg-file-info">
                            Select a CSV file to begin.
                        </p>
                    </div>

                    <div class="sqlg-file-summary" id="sqlg-file-summary"
                         style="display:none;">
                        <div>
                            <span>File</span>
                            <strong id="sqlg-file-name">-</strong>
                        </div>
                        <div>
                            <span>Total Rows</span>
                            <strong id="sqlg-row-count">0</strong>
                        </div>
                        <div>
                            <span>Total Columns</span>
                            <strong id="sqlg-column-count">0</strong>
                        </div>
                    </div>
                </div>

                <div class="sqlg-section">
                    <h3>2. Configure Columns</h3>

                    <div class="sqlg-column-grid">

                        <div class="sqlg-field">
                            <label for="sqlg-code-column">
                                Primary Column
                            </label>

                            <select id="sqlg-code-column" disabled>
                                <option value="">Upload CSV first</option>
                            </select>

                            <small>
                                Used for {{consignment_codes}}
                            </small>
                        </div>

                        <div class="sqlg-field">
                            <label for="sqlg-line-column">
                                Secondary Column
                            </label>

                            <select id="sqlg-line-column" disabled>
                                <option value="">Upload CSV first</option>
                            </select>

                            <small>
                                Used for {{consignment_line_ids}}
                            </small>
                        </div>

                    </div>

                    <div class="sqlg-options">
                        <label>
                            <input type="checkbox" id="sqlg-skip-empty" checked>
                            Skip rows with empty primary column
                        </label>

                        <label>
                            <input type="checkbox" id="sqlg-unique">
                            Remove duplicate values
                        </label>

                        <label>
                            <input type="checkbox" id="sqlg-escape" checked>
                            Escape SQL single quotes
                        </label>
                    </div>
                </div>

                <div class="sqlg-section">
                    <h3>3. Output Filename</h3>

                    <div class="sqlg-filename-grid">

                        <div class="sqlg-field">
                            <label for="sqlg-brand">Brand</label>
                            <select id="sqlg-brand">
                                <option value="UQ">UQ</option>
                                <option value="GU">GU</option>
                                <option value="CUSTOM">CUSTOM</option>
                            </select>
                        </div>

                        <div class="sqlg-field">
                            <label for="sqlg-ticket">Ticket / Reference</label>
                            <input
                                type="text"
                                id="sqlg-ticket"
                                value="OMS-GOM-53791"
                                placeholder="OMS-GOM-53791"
                            />
                        </div>

                        <div class="sqlg-field">
                            <label for="sqlg-date">Date (MMDD)</label>
                            <input
                                type="text"
                                id="sqlg-date"
                                value="${formattedDate}"
                                maxlength="4"
                            />
                        </div>
                    </div>

                    <div class="sqlg-field sqlg-custom-brand"
                         id="sqlg-custom-brand-wrapper"
                         style="display:none;">
                        <label for="sqlg-custom-brand">Custom Brand Name</label>
                        <input
                            type="text"
                            id="sqlg-custom-brand"
                            placeholder="Enter brand name"
                        />
                    </div>

                    <div class="sqlg-field">
                        <label for="sqlg-output-name">
                            Output filename preview
                        </label>
                        <input
                            type="text"
                            id="sqlg-output-name"
                            readonly
                        />
                    </div>
                </div>

                <div class="sqlg-section">
                    <div class="sqlg-template-header">
                        <div>
                            <h3>4. SQL Template</h3>
                            <p>
                                Customize the SQL output using the available
                                placeholders.
                            </p>
                        </div>

                        <button
                            type="button"
                            id="sqlg-reset-template"
                            class="sqlg-secondary-btn">
                            Reset Template
                        </button>
                    </div>

                    <div class="sqlg-field">
                        <label for="sqlg-template">
                            Query Template
                        </label>

                        <textarea
                            id="sqlg-template"
                            spellcheck="false"
                        >ttes({{consignment_codes}});

tes({{consignment_line_ids}});
tes({{consignment_line_ids}});

ttes({{consignment_codes}});</textarea>
                    </div>

                    <div class="sqlg-placeholder-box">
                        <strong>Available placeholders</strong>

                        <div class="sqlg-placeholder-list">
                            <code>{{consignment_codes}}</code>
                            <span>Comma-separated quoted primary values</span>

                            <code>{{consignment_line_ids}}</code>
                            <span>Comma-separated quoted secondary values</span>

                            <code>{{count}}</code>
                            <span>Total processed rows</span>

                            <code>{{name}}</code>
                            <span>Selected brand</span>

                            <code>{{date}}</code>
                            <span>Current date in MMDD format</span>

                            <code>{{filename}}</code>
                            <span>Original CSV filename</span>
                        </div>
                    </div>
                </div>

                <div class="sqlg-actions">
                    <button
                        type="button"
                        id="sqlg-generate"
                        class="sqlg-primary-btn"
                        disabled>
                        Generate SQL
                    </button>

                    <button
                        type="button"
                        id="sqlg-clear"
                        class="sqlg-secondary-btn">
                        Clear
                    </button>

                    <button
                        type="button"
                        id="sqlg-download"
                        class="sqlg-download-btn"
                        disabled>
                        Download SQL
                    </button>
                </div>

                <div id="sqlg-message"></div>
            </div>

            <div class="sqlg-card">
                <div class="sqlg-preview-header">
                    <div>
                        <h3>5. SQL Preview</h3>
                        <p>Review the generated SQL before downloading.</p>
                    </div>

                    <div class="sqlg-preview-actions">
                        <span id="sqlg-preview-count">0 lines</span>

                        <button
                            type="button"
                            id="sqlg-copy"
                            class="sqlg-secondary-btn"
                            disabled>
                            Copy SQL
                        </button>
                    </div>
                </div>

                <div class="sqlg-preview-wrapper">
                    <div class="sqlg-line-numbers" id="sqlg-line-numbers">
                        <span>1</span>
                    </div>

                    <pre class="sqlg-code-preview"><code
                        id="sqlg-preview-code"
                        class="sqlg-highlight">-- SQL preview will appear here</code></pre>
                </div>
            </div>

            <div class="sqlg-card">
                <h3>CSV Data Preview</h3>

                <div class="sqlg-table-wrapper">
                    <table class="sqlg-table" id="sqlg-data-table">
                        <thead>
                            <tr>
                                <th>Upload CSV to preview data</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

        </div>
        `;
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
      const count = firstLine.split(item).length - 1;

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
      const name = header.trim();

      return name || `Column_${index + 1}`;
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
       SQL SYNTAX HIGHLIGHT
       ===================================== */

  function highlightSQL(sql) {
    const tokenRegex =
      /(--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:\\.|[^"])*"|`[^`]*`|\b(?:SELECT|FROM|WHERE|UPDATE|SET|INSERT|INTO|VALUES|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|ON|AND|OR|NOT|NULL|IS|IN|AS|ORDER|BY|GROUP|HAVING|LIMIT|DISTINCT|CASE|WHEN|THEN|ELSE|END|BEGIN|COMMIT|ROLLBACK|CREATE|ALTER|TABLE|DROP|INDEX|LIKE|BETWEEN|EXISTS|UNION|ALL|ASC|DESC|COUNT|MAX|MIN|SUM|AVG|INTO|RETURNING)\b|\b\d+\b)/gi;

    let result = "";
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(sql)) !== null) {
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

      lastIndex = tokenRegex.lastIndex;
    }

    result += escapeHTML(sql.slice(lastIndex));

    return result;
  }

  /* =====================================
       GET ELEMENTS
       ===================================== */

  function get(id) {
    return document.getElementById(`sqlg-${id}`);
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

    reader.onload = function (event) {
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

        generatedSQL = "";
        updateOutputName();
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

    reader.onerror = function () {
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
    const selects = [get("code-column"), get("line-column")];

    selects.forEach((select) => {
      select.innerHTML = "";

      csvHeaders.forEach((header) => {
        const option = document.createElement("option");

        option.value = header;
        option.textContent = header;

        select.appendChild(option);
      });

      select.disabled = false;
    });

    const codeHeader = csvHeaders.find(
      (header) => header.toLowerCase() === "consignment_code",
    );

    const lineHeader = csvHeaders.find(
      (header) => header.toLowerCase() === "consignment_line_id",
    );

    if (codeHeader) {
      get("code-column").value = codeHeader;
    }

    if (lineHeader) {
      get("line-column").value = lineHeader;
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
    const selected = get("brand").value;

    if (selected === "CUSTOM") {
      return get("custom-brand").value.trim() || "CUSTOM";
    }

    return selected;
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

    const ticket = get("ticket").value.trim() || "SQL";
    const date = get("date").value.trim() || formattedDate;

    const filename = `${brand}-${ticket}-${date}.sql`;

    get("output-name").value = filename;
  }

  /* =====================================
       SQL VALUE FORMATTING
       ===================================== */

  function formatSQLValue(value) {
    if (get("escape").checked) {
      value = value.replace(/'/g, "''");
    }

    return `'${value}'`;
  }

  function getUniqueValues(values) {
    if (!get("unique").checked) {
      return values;
    }

    return [...new Set(values)];
  }

  /* =====================================
       PREPARE CSV VALUES
       ===================================== */

  function prepareData() {
    const codeColumn = get("code-column").value;
    const lineColumn = get("line-column").value;

    if (!codeColumn) {
      throw new Error("Please select the primary column.");
    }

    const skipEmpty = get("skip-empty").checked;

    const rows = csvData.filter((row) => {
      if (!skipEmpty) return true;

      return String(row[codeColumn] || "").trim() !== "";
    });

    if (rows.length === 0) {
      throw new Error("No valid data found in the selected column.");
    }

    let codes = rows
      .map((row) => String(row[codeColumn] || "").trim())
      .filter((value) => value !== "");

    let lineIds = lineColumn
      ? rows
          .map((row) => String(row[lineColumn] || "").trim())
          .filter((value) => value !== "")
      : [];

    codes = getUniqueValues(codes);
    lineIds = getUniqueValues(lineIds);

    return {
      rows,
      codes,
      lineIds,
    };
  }

  /* =====================================
       GENERATE SQL
       ===================================== */

  function generate() {
    try {
      if (!csvData.length) {
        throw new Error("Please upload a CSV file first.");
      }

      const prepared = prepareData();

      const template = get("template").value;

      if (!template.trim()) {
        throw new Error("SQL template cannot be empty.");
      }

      const brand = getBrand();

      const date = get("date").value.trim() || formattedDate;

      const replacements = {
        "{{consignment_codes}}": prepared.codes.map(formatSQLValue).join(", "),

        "{{consignment_line_ids}}": prepared.lineIds
          .map(formatSQLValue)
          .join(", "),

        "{{count}}": String(prepared.rows.length),

        "{{name}}": brand,

        "{{date}}": date,

        "{{filename}}": currentFileName,
      };

      generatedSQL = template.replace(
        /\{\{consignment_codes\}\}|\{\{consignment_line_ids\}\}|\{\{count\}\}|\{\{name\}\}|\{\{date\}\}|\{\{filename\}\}/g,
        (placeholder) => {
          return replacements[placeholder] ?? placeholder;
        },
      );

      updatePreview();

      get("download").disabled = false;
      get("copy").disabled = false;

      showMessage(
        `SQL generated successfully. ${prepared.rows.length} rows processed.`,
        "success",
      );
    } catch (error) {
      showMessage(error.message, "error");
    }
  }

  /* =====================================
       SQL PREVIEW
       ===================================== */

  function updatePreview() {
    const code = get("preview-code");
    const lines = generatedSQL.split("\n");

    code.innerHTML = highlightSQL(generatedSQL);

    get("preview-count").textContent =
      `${lines.length} lines | ${generatedSQL.length} characters`;

    get("line-numbers").innerHTML = lines
      .map((_, index) => `<span>${index + 1}</span>`)
      .join("");

    const preview = document.querySelector(".sqlg-code-preview");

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

    const filename = get("output-name").value.trim() || "result.sql";

    const blob = new Blob([generatedSQL], { type: "text/plain;charset=utf-8" });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename.endsWith(".sql") ? filename : `${filename}.sql`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showMessage(`Downloaded ${link.download}`, "success");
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
        "Clipboard access failed. Please copy the SQL manually.",
        "error",
      );
    }
  }

  /* =====================================
       CSV DATA PREVIEW
       ===================================== */

  function renderDataPreview() {
    const table = get("data-table");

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
      table.insertAdjacentHTML(
        "afterend",
        `<p class="sqlg-table-note">
                    Showing 10 of ${csvData.length} rows.
                </p>`,
      );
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
    get("file-info").textContent = "Select a CSV file to begin.";

    get("file-summary").style.display = "none";

    get("code-column").innerHTML = '<option value="">Upload CSV first</option>';

    get("line-column").innerHTML = '<option value="">Upload CSV first</option>';

    get("code-column").disabled = true;
    get("line-column").disabled = true;

    get("generate").disabled = true;

    get("brand").value = "UQ";
    get("ticket").value = "OMS-GOM-53791";
    get("date").value = formattedDate;

    get("unique").checked = false;
    get("skip-empty").checked = true;
    get("escape").checked = true;

    get("template").value = defaultTemplate();

    get("data-table").innerHTML = `
            <thead>
                <tr><th>Upload CSV to preview data</th></tr>
            </thead>
            <tbody></tbody>
        `;

    get("custom-brand-wrapper").style.display = "none";

    updateOutputName();
    clearPreview();

    showMessage("", "info");
  }

  function defaultTemplate() {
    return `select
pc.consignment_code,
pc.consignment_status,
pcl.consignment_line_id,
pcl.consignment_line_status,
pcli.item_status
from
pnmo_consignment.pcon_consignment pc
join pnmo_consignment.pcon_consignment_line pcl on
pcl.consignment_id = pc.consignment_id
join pnmo_consignment.pcon_consignment_line_item pcli on
pcli.consignment_id = pc.consignment_id
where
pc.consignment_code in ({{consignment_codes}});

update pnmo_consignment.pcon_consignment_line pcl set pcl.consignment_line_status = 'CANCELLED' where pcl.consignment_line_id in ({{consignment_line_ids}});
update pnmo_consignment.pcon_consignment_line_item pcli set pcli.item_status = 'CANCELLED' where pcli.consignment_line_id in ({{consignment_line_ids}});

select
pc.consignment_code,
pc.consignment_status,
pcl.consignment_line_id,
pcl.consignment_line_status,
pcli.item_status
from
pnmo_consignment.pcon_consignment pc
join pnmo_consignment.pcon_consignment_line pcl on
pcl.consignment_id = pc.consignment_id
join pnmo_consignment.pcon_consignment_line_item pcli on
pcli.consignment_id = pc.consignment_id
where
pc.consignment_code in ({{consignment_codes}});`;
  }

  /* =====================================
       EVENT LISTENERS
       ===================================== */

  function init() {
    const root = document.querySelector(".sql-generator");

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

    ["ticket", "date", "custom-brand"].forEach((id) => {
      get(id).addEventListener("input", updateOutputName);
    });

    get("reset-template").addEventListener("click", () => {
      get("template").value = defaultTemplate();

      clearPreview();

      showMessage("Template restored to default.", "success");
    });

    [
      "code-column",
      "line-column",
      "skip-empty",
      "unique",
      "escape",
      "template",
    ].forEach((id) => {
      get(id).addEventListener("change", clearPreview);
    });

    get("template").addEventListener("input", clearPreview);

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

function renderGom53791() {
  return SQLGenerator.render();
}

function initGom53791() {
  SQLGenerator.init();
}
