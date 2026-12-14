const CSVTableEditor = (() => {
  const state = {
    fileName: "",
    columns: [],
    rows: [],
    filteredRows: [],
    filters: {},
    sort: {
      columnId: null,
      direction: "asc",
    },
  };

  const escapeHTML = (value) => {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  const createId = () => {
    return `col_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  };

  const parseCSV = (text) => {
    const firstLine = text.split(/\r?\n/)[0] || "";

    const delimiters = [",", ";", "\t"];
    let delimiter = ",";

    let highestCount = -1;

    delimiters.forEach((item) => {
      const count = firstLine.split(item).length - 1;

      if (count > highestCount) {
        highestCount = count;
        delimiter = item;
      }
    });

    const result = [];
    let row = [];
    let cell = "";
    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];

      if (char === '"') {
        if (insideQuotes && nextChar === '"') {
          cell += '"';
          i++;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (char === delimiter && !insideQuotes) {
        row.push(cell);
        cell = "";
      } else if ((char === "\n" || char === "\r") && !insideQuotes) {
        if (char === "\r" && nextChar === "\n") {
          i++;
        }

        row.push(cell);

        if (row.some((value) => value !== "")) {
          result.push(row);
        }

        row = [];
        cell = "";
      } else {
        cell += char;
      }
    }

    row.push(cell);

    if (row.some((value) => value !== "")) {
      result.push(row);
    }

    return result;
  };

  const getColumnIndex = (columnId) => {
    return state.columns.findIndex((column) => {
      return column.id === columnId;
    });
  };

  const getUniqueValues = (columnId) => {
    const index = getColumnIndex(columnId);

    if (index === -1) return [];

    return [...new Set(state.rows.map((row) => String(row[index] ?? "")))].sort(
      (a, b) => {
        return a.localeCompare(b, undefined, {
          numeric: true,
          sensitivity: "base",
        });
      },
    );
  };

  const applyFilters = () => {
    let rows = [...state.rows];

    Object.entries(state.filters).forEach(([columnId, filter]) => {
      const index = getColumnIndex(columnId);

      if (index === -1) return;

      if (filter.selected !== null) {
        rows = rows.filter((row) => {
          return filter.selected.has(String(row[index] ?? ""));
        });
      }

      if (filter.search) {
        const search = filter.search.toLowerCase();

        rows = rows.filter((row) => {
          return String(row[index] ?? "")
            .toLowerCase()
            .includes(search);
        });
      }
    });

    if (state.sort.columnId) {
      const index = getColumnIndex(state.sort.columnId);

      if (index !== -1) {
        const direction = state.sort.direction === "asc" ? 1 : -1;

        rows.sort((a, b) => {
          const valueA = String(a[index] ?? "").trim();
          const valueB = String(b[index] ?? "").trim();

          const numberA = Number(valueA);
          const numberB = Number(valueB);

          if (
            valueA !== "" &&
            valueB !== "" &&
            Number.isFinite(numberA) &&
            Number.isFinite(numberB)
          ) {
            return (numberA - numberB) * direction;
          }

          return (
            valueA.localeCompare(valueB, undefined, {
              numeric: true,
              sensitivity: "base",
            }) * direction
          );
        });
      }
    }

    state.filteredRows = rows;

    renderTable();
    renderStats();
  };

  const renderCSVTableEditor = () => {
    return `
            <style>
                .csvte {
                    --csvte-bg: #111827;
                    --csvte-card: #1e293b;
                    --csvte-input: #0f172a;
                    --csvte-border: #334155;
                    --csvte-text: #f1f5f9;
                    --csvte-muted: #94a3b8;
                    --csvte-accent: #3b82f6;

                    color: var(--csvte-text);
                    width: 100%;
                    font-size: 14px;
                }

                .csvte,
                .csvte * {
                    box-sizing: border-box;
                }

                .csvte-card {
                    background: var(--csvte-card);
                    border: 1px solid var(--csvte-border);
                    border-radius: 10px;
                    padding: 18px;
                    margin-bottom: 16px;
                }

                .csvte h2,
                .csvte h3 {
                    color: #f8fafc;
                    margin: 0 0 12px;
                }

                .csvte p {
                    color: var(--csvte-muted);
                    margin: 5px 0 0;
                }

                .csvte-toolbar {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 10px;
                    align-items: center;
                    margin-top: 16px;
                }

                .csvte-btn {
                    border: 1px solid var(--csvte-border);
                    background: #334155;
                    color: #f8fafc;
                    padding: 9px 14px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 13px;
                    font-weight: 600;
                }

                .csvte-btn:hover {
                    background: #475569;
                }

                .csvte-btn.primary {
                    background: #2563eb;
                    border-color: #2563eb;
                }

                .csvte-btn.primary:hover {
                    background: #1d4ed8;
                }

                .csvte-btn.success {
                    background: #15803d;
                    border-color: #15803d;
                }

                .csvte-btn.danger {
                    background: #991b1b;
                    border-color: #991b1b;
                }

                .csvte-btn:disabled {
                    opacity: .4;
                    cursor: not-allowed;
                }

                .csvte-file-input {
                    display: none;
                }

                .csvte-upload {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-direction: column;
                    min-height: 130px;
                    border: 2px dashed #475569;
                    border-radius: 8px;
                    cursor: pointer;
                    padding: 20px;
                    text-align: center;
                    background: #172235;
                }

                .csvte-upload:hover {
                    border-color: #60a5fa;
                    background: #1e293b;
                }

                .csvte-upload strong {
                    color: #f8fafc;
                    font-size: 15px;
                }

                .csvte-upload span {
                    color: #94a3b8;
                    margin-top: 7px;
                }

                .csvte-file-info {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 12px;
                    align-items: center;
                    justify-content: space-between;
                    margin-top: 12px;
                    color: #cbd5e1;
                }

                .csvte-stats {
                    display: grid;
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                    gap: 12px;
                    margin-bottom: 16px;
                }

                .csvte-stat {
                    background: #172235;
                    border: 1px solid #334155;
                    border-radius: 8px;
                    padding: 13px;
                }

                .csvte-stat span {
                    display: block;
                    color: #94a3b8;
                    font-size: 12px;
                    margin-bottom: 5px;
                }

                .csvte-stat strong {
                    font-size: 21px;
                    color: #f8fafc;
                }

                .csvte-table-toolbar {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                    gap: 10px;
                    margin-bottom: 12px;
                }

                .csvte-table-wrap {
                    width: 100%;
                    overflow: auto;
                    max-height: 650px;
                    border: 1px solid #334155;
                    border-radius: 8px;
                }

                .csvte-table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                    min-width: 600px;
                    color: #e2e8f0;
                    background: #172235;
                }

                .csvte-table th {
                    position: sticky;
                    top: 0;
                    z-index: 2;
                    background: #334155;
                    color: #ffffff;
                    padding: 10px;
                    text-align: left;
                    border-bottom: 1px solid #475569;
                    white-space: nowrap;
                }

                .csvte-table td {
                    padding: 9px 10px;
                    border-bottom: 1px solid #334155;
                    color: #e2e8f0;
                    white-space: nowrap;
                    max-width: 350px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .csvte-table tr:hover td {
                    background: #26364d;
                }

                .csvte-table td[contenteditable="true"] {
                    cursor: text;
                    outline: 1px dashed #60a5fa;
                    background: #1e3a5f;
                    white-space: pre-wrap;
                }

                .csvte-table th:first-child,
                .csvte-table td:first-child {
                    position: sticky;
                    left: 0;
                    z-index: 1;
                    background: #26364d;
                }

                .csvte-table th:first-child {
                    z-index: 3;
                    background: #334155;
                }

                .csvte-th-content {
                    display: flex;
                    align-items: center;
                    gap: 7px;
                }

                .csvte-th-name {
                    cursor: pointer;
                    font-weight: 700;
                }

                .csvte-th-actions {
                    display: flex;
                    gap: 4px;
                    margin-left: auto;
                }

                .csvte-icon-btn {
                    border: 0;
                    background: transparent;
                    color: #cbd5e1;
                    cursor: pointer;
                    padding: 3px 5px;
                    border-radius: 4px;
                    font-size: 13px;
                }

                .csvte-icon-btn:hover {
                    background: #475569;
                    color: #ffffff;
                }

                .csvte-filter-wrapper {
                    position: relative;
                }

                .csvte-filter-menu {
                    position: fixed;
                    z-index: 10000;
                    width: 260px;
                    max-height: 380px;
                    overflow: auto;
                    background: #1e293b;
                    border: 1px solid #475569;
                    border-radius: 8px;
                    padding: 12px;
                    box-shadow: 0 10px 30px #0008;
                    color: #f8fafc;
                }

                .csvte-filter-menu input[type="text"] {
                    width: 100%;
                    padding: 8px;
                    margin-bottom: 9px;
                    background: #0f172a;
                    color: #f8fafc;
                    border: 1px solid #475569;
                    border-radius: 5px;
                }

                .csvte-filter-options {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                    margin-bottom: 9px;
                }

                .csvte-filter-options button {
                    background: transparent;
                    border: 0;
                    color: #60a5fa;
                    cursor: pointer;
                    font-size: 12px;
                }

                .csvte-filter-list {
                    max-height: 210px;
                    overflow-y: auto;
                }

                .csvte-filter-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 5px 2px;
                    color: #e2e8f0;
                    cursor: pointer;
                    overflow-wrap: anywhere;
                }

                .csvte-filter-item input {
                    accent-color: #3b82f6;
                }

                .csvte-filter-footer {
                    display: flex;
                    gap: 8px;
                    margin-top: 10px;
                    padding-top: 10px;
                    border-top: 1px solid #475569;
                }

                .csvte-filter-footer button {
                    flex: 1;
                    padding: 7px;
                    border-radius: 5px;
                    cursor: pointer;
                    border: 1px solid #475569;
                    background: #334155;
                    color: white;
                }

                .csvte-empty {
                    text-align: center;
                    color: #94a3b8;
                    padding: 35px !important;
                }

                .csvte-message {
                    display: none;
                    padding: 10px 12px;
                    margin-top: 12px;
                    border-radius: 6px;
                    background: #172235;
                    color: #e2e8f0;
                }

                .csvte-message.success {
                    display: block;
                    color: #86efac;
                    border: 1px solid #166534;
                }

                .csvte-message.error {
                    display: block;
                    color: #fca5a5;
                    border: 1px solid #991b1b;
                }

                .csvte-hint {
                    font-size: 12px;
                    color: #94a3b8;
                    margin-top: 10px;
                }

                @media (max-width: 650px) {
                    .csvte-stats {
                        grid-template-columns: 1fr;
                    }

                    .csvte-card {
                        padding: 12px;
                    }

                    .csvte-toolbar > button {
                        flex: 1;
                    }
                }
            </style>

            <div class="csvte" id="csvte-root">
                <div class="csvte-card">
                    <h2>CSV Table Editor</h2>
                    <p>
                        Upload CSV untuk melihat, memfilter,
                        mengedit, dan mengexport data ke Excel.
                    </p>

                    <label class="csvte-upload" for="csvte-file">
                        <strong>Upload CSV File</strong>
                        <span>Click untuk memilih file CSV</span>
                        <span>Format: .csv</span>
                    </label>

                    <input
                        type="file"
                        id="csvte-file"
                        class="csvte-file-input"
                        accept=".csv,text/csv"
                    >

                    <div class="csvte-file-info">
                        <span id="csvte-filename">Belum ada file</span>
                        <button
                            class="csvte-btn"
                            id="csvte-reset"
                            type="button"
                        >
                            Reset
                        </button>
                    </div>

                    <div class="csvte-message" id="csvte-message"></div>
                </div>

                <div id="csvte-workspace" style="display:none">
                    <div class="csvte-stats">
                        <div class="csvte-stat">
                            <span>Total Rows</span>
                            <strong id="csvte-total-rows">0</strong>
                        </div>

                        <div class="csvte-stat">
                            <span>Filtered Rows</span>
                            <strong id="csvte-filtered-rows">0</strong>
                        </div>

                        <div class="csvte-stat">
                            <span>Total Columns</span>
                            <strong id="csvte-total-columns">0</strong>
                        </div>
                    </div>

                    <div class="csvte-card">
                        <div class="csvte-table-toolbar">
                            <div>
                                <h3>Data Preview</h3>
                                <p>
                                    Double-click cell untuk edit.
                                    Klik nama kolom untuk sorting.
                                </p>
                            </div>

                            <div class="csvte-toolbar">
                                <button
                                    class="csvte-btn"
                                    id="csvte-clear-filters"
                                    type="button"
                                >
                                    Clear Filters
                                </button>

                                <button
                                    class="csvte-btn success"
                                    id="csvte-export"
                                    type="button"
                                >
                                    Export Excel
                                </button>
                            </div>
                        </div>

                        <div class="csvte-table-wrap">
                            <table class="csvte-table">
                                <thead id="csvte-thead"></thead>
                                <tbody id="csvte-tbody"></tbody>
                            </table>
                        </div>

                        <div class="csvte-hint">
                            Tips: gunakan ikon filter untuk memilih
                            nilai tertentu. Double-click isi cell
                            untuk mengedit data.
                        </div>
                    </div>
                </div>

                <div
                    class="csvte-filter-menu"
                    id="csvte-filter-menu"
                    style="display:none"
                ></div>
            </div>
        `;
  };

  const renderStats = () => {
    const totalRows = document.getElementById("csvte-total-rows");
    const filteredRows = document.getElementById("csvte-filtered-rows");
    const totalColumns = document.getElementById("csvte-total-columns");

    if (!totalRows) return;

    totalRows.textContent = state.rows.length.toLocaleString();
    filteredRows.textContent = state.filteredRows.length.toLocaleString();
    totalColumns.textContent = state.columns.length.toLocaleString();
  };

  const renderTable = () => {
    const thead = document.getElementById("csvte-thead");
    const tbody = document.getElementById("csvte-tbody");

    if (!thead || !tbody) return;

    const headerHTML = `
            <tr>
                <th>#</th>

                ${state.columns
                  .map((column) => {
                    const activeFilter = state.filters[column.id];
                    const isFiltered =
                      activeFilter &&
                      (activeFilter.selected !== null || activeFilter.search);

                    const sortIcon =
                      state.sort.columnId === column.id
                        ? state.sort.direction === "asc"
                          ? "↑"
                          : "↓"
                        : "↕";

                    return `
                        <th>
                            <div class="csvte-th-content">
                                <span
                                    class="csvte-th-name"
                                    data-sort="${escapeHTML(column.id)}"
                                    title="Klik untuk sorting"
                                >
                                    ${escapeHTML(column.name)}
                                    ${sortIcon}
                                </span>

                                <div class="csvte-th-actions">
                                    <button
                                        class="csvte-icon-btn"
                                        data-filter="${escapeHTML(column.id)}"
                                        title="Filter"
                                    >
                                        ${isFiltered ? "🔵" : "▼"}
                                    </button>

                                    <button
                                        class="csvte-icon-btn"
                                        data-rename="${escapeHTML(column.id)}"
                                        title="Rename column"
                                    >
                                        ✎
                                    </button>

                                    <button
                                        class="csvte-icon-btn"
                                        data-delete="${escapeHTML(column.id)}"
                                        title="Delete column"
                                    >
                                        ×
                                    </button>
                                </div>
                            </div>
                        </th>
                    `;
                  })
                  .join("")}
            </tr>
        `;

    thead.innerHTML = headerHTML;

    if (!state.filteredRows.length) {
      tbody.innerHTML = `
                <tr>
                    <td
                        colspan="${state.columns.length + 1}"
                        class="csvte-empty"
                    >
                        Tidak ada data yang cocok dengan filter.
                    </td>
                </tr>
            `;

      return;
    }

    const rowIndexes = state.filteredRows.map((row) => {
      return state.rows.indexOf(row);
    });

    tbody.innerHTML = state.filteredRows
      .map((row, rowIndex) => {
        const originalIndex = rowIndexes[rowIndex];

        return `
                <tr>
                    <td>${rowIndex + 1}</td>

                    ${state.columns
                      .map((column) => {
                        const columnIndex = getColumnIndex(column.id);

                        return `
                            <td
                                contenteditable="false"
                                data-row="${originalIndex}"
                                data-column="${escapeHTML(column.id)}"
                                title="Double-click untuk edit"
                            >${escapeHTML(row[columnIndex] ?? "")}</td>
                        `;
                      })
                      .join("")}
                </tr>
            `;
      })
      .join("");
  };

  const showMessage = (message, type = "success") => {
    const element = document.getElementById("csvte-message");

    if (!element) return;

    element.textContent = message;
    element.className = `csvte-message ${type}`;
  };

  const hideFilterMenu = () => {
    const menu = document.getElementById("csvte-filter-menu");

    if (menu) {
      menu.style.display = "none";
      menu.innerHTML = "";
    }
  };

  const openFilterMenu = (columnId, button) => {
    const menu = document.getElementById("csvte-filter-menu");
    const values = getUniqueValues(columnId);

    const existingFilter = state.filters[columnId];

    const selected =
      existingFilter?.selected === undefined || existingFilter.selected === null
        ? new Set(values)
        : new Set(existingFilter.selected);

    const rect = button.getBoundingClientRect();

    menu.style.display = "block";
    menu.style.left = `${Math.min(rect.left, window.innerWidth - 275)}px`;

    menu.style.top = `${Math.min(rect.bottom + 5, window.innerHeight - 390)}px`;

    menu.innerHTML = `
            <strong>Filter Values</strong>

            <input
                type="text"
                id="csvte-filter-search"
                placeholder="Search values..."
            >

            <div class="csvte-filter-options">
                <button type="button" id="csvte-select-all">
                    Select All
                </button>

                <button type="button" id="csvte-deselect-all">
                    Deselect All
                </button>
            </div>

            <div class="csvte-filter-list" id="csvte-filter-list">
                ${values
                  .map(
                    (value, index) => `
                    <label
                        class="csvte-filter-item"
                        data-filter-value="${index}"
                    >
                        <input
                            type="checkbox"
                            class="csvte-filter-checkbox"
                            value="${index}"
                            ${selected.has(value) ? "checked" : ""}
                        >

                        <span>${escapeHTML(value || "(Blank)")}</span>
                    </label>
                `,
                  )
                  .join("")}
            </div>

            <div class="csvte-filter-footer">
                <button type="button" id="csvte-filter-cancel">
                    Cancel
                </button>

                <button
                    type="button"
                    id="csvte-filter-apply"
                    style="background:#2563eb;border-color:#2563eb"
                >
                    Apply
                </button>
            </div>
        `;

    const searchInput = menu.querySelector("#csvte-filter-search");
    const filterItems = menu.querySelectorAll(".csvte-filter-item");

    searchInput.addEventListener("input", () => {
      const search = searchInput.value.toLowerCase();

      filterItems.forEach((item) => {
        const text = item.textContent.toLowerCase();

        item.style.display = text.includes(search) ? "flex" : "none";
      });
    });

    menu.querySelector("#csvte-select-all").addEventListener("click", () => {
      filterItems.forEach((item) => {
        if (item.style.display !== "none") {
          item.querySelector("input").checked = true;
        }
      });
    });

    menu.querySelector("#csvte-deselect-all").addEventListener("click", () => {
      filterItems.forEach((item) => {
        if (item.style.display !== "none") {
          item.querySelector("input").checked = false;
        }
      });
    });

    menu
      .querySelector("#csvte-filter-cancel")
      .addEventListener("click", hideFilterMenu);

    menu.querySelector("#csvte-filter-apply").addEventListener("click", () => {
      const checkedIndexes = [
        ...menu.querySelectorAll(".csvte-filter-checkbox:checked"),
      ].map((input) => Number(input.value));

      const selectedValues = new Set(
        checkedIndexes.map((index) => values[index]),
      );

      if (selectedValues.size === values.length) {
        delete state.filters[columnId];
      } else {
        state.filters[columnId] = {
          selected: selectedValues,
          search: "",
        };
      }

      hideFilterMenu();
      applyFilters();
    });
  };

  const renameColumn = (columnId) => {
    const column = state.columns.find((item) => {
      return item.id === columnId;
    });

    if (!column) return;

    const newName = prompt("Masukkan nama kolom baru:", column.name);

    if (newName === null) return;

    const trimmedName = newName.trim();

    if (!trimmedName) {
      showMessage("Nama kolom tidak boleh kosong.", "error");
      return;
    }

    column.name = trimmedName;

    renderTable();
    showMessage(`Kolom berhasil diubah menjadi "${trimmedName}".`);
  };

  const deleteColumn = (columnId) => {
    const columnIndex = getColumnIndex(columnId);

    if (columnIndex === -1) return;

    const column = state.columns[columnIndex];

    if (!confirm(`Hapus kolom "${column.name}" beserta seluruh datanya?`)) {
      return;
    }

    state.columns.splice(columnIndex, 1);

    state.rows.forEach((row) => {
      row.splice(columnIndex, 1);
    });

    delete state.filters[columnId];

    if (state.sort.columnId === columnId) {
      state.sort = {
        columnId: null,
        direction: "asc",
      };
    }

    applyFilters();
    showMessage(`Kolom "${column.name}" berhasil dihapus.`);
  };

  const sortColumn = (columnId) => {
    if (state.sort.columnId === columnId) {
      state.sort.direction = state.sort.direction === "asc" ? "desc" : "asc";
    } else {
      state.sort.columnId = columnId;
      state.sort.direction = "asc";
    }

    applyFilters();
  };

  const handleCellEdit = (cell) => {
    const rowIndex = Number(cell.dataset.row);
    const columnId = cell.dataset.column;
    const columnIndex = getColumnIndex(columnId);

    if (
      !Number.isInteger(rowIndex) ||
      rowIndex < 0 ||
      rowIndex >= state.rows.length ||
      columnIndex === -1
    ) {
      return;
    }

    const originalValue = String(state.rows[rowIndex][columnIndex] ?? "");

    cell.contentEditable = "true";
    cell.focus();

    const range = document.createRange();
    range.selectNodeContents(cell);

    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);

    const save = () => {
      const newValue = cell.textContent;

      state.rows[rowIndex][columnIndex] = newValue;

      cell.contentEditable = "false";

      applyFilters();
      showMessage("Data berhasil diperbarui.");
    };

    const cancel = () => {
      cell.textContent = originalValue;
      cell.contentEditable = "false";
    };

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        cell.removeEventListener("keydown", onKeyDown);
        cancel();
      }

      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        cell.removeEventListener("keydown", onKeyDown);
        cell.blur();
      }
    };

    cell.addEventListener("keydown", onKeyDown);

    cell.addEventListener(
      "blur",
      () => {
        cell.removeEventListener("keydown", onKeyDown);

        if (cell.contentEditable === "true") {
          save();
        }
      },
      { once: true },
    );
  };

  const exportExcel = () => {
    if (typeof XLSX === "undefined") {
      showMessage(
        "SheetJS belum dimuat. Periksa script XLSX di index.html.",
        "error",
      );
      return;
    }

    if (!state.columns.length) {
      showMessage("Tidak ada kolom untuk diexport.", "error");
      return;
    }

    const headers = state.columns.map((column) => column.name);

    const exportRows = state.filteredRows.map((row) => {
      return state.columns.map((column) => {
        const index = getColumnIndex(column.id);
        return row[index] ?? "";
      });
    });

    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...exportRows]);

    worksheet["!cols"] = headers.map((header, index) => {
      const maxLength = Math.max(
        String(header).length,
        ...exportRows.map((row) => {
          return String(row[index] ?? "").length;
        }),
      );

      return {
        wch: Math.min(Math.max(maxLength + 2, 12), 45),
      };
    });

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "CSV Data");

    const baseName = state.fileName
      .replace(/\.[^/.]+$/, "")
      .replace(/[\\/:*?"<>|]/g, "_");

    const fileName = `${baseName || "csv-data"}-export.xlsx`;

    XLSX.writeFile(workbook, fileName);

    showMessage(`Excel berhasil diexport: ${fileName}`);
  };

  const loadCSV = async (file) => {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      showMessage("File harus berformat CSV.", "error");
      return;
    }

    try {
      const text = await file.text();
      const parsed = parseCSV(text);

      if (parsed.length < 1) {
        showMessage("CSV kosong atau tidak valid.", "error");
        return;
      }

      const headers = parsed[0].map((value, index) => {
        return String(value).trim() || `Column ${index + 1}`;
      });

      const rows = parsed.slice(1).map((row) => {
        return headers.map((_, index) => {
          return String(row[index] ?? "");
        });
      });

      state.fileName = file.name;

      state.columns = headers.map((name) => ({
        id: createId(),
        name,
      }));

      state.rows = rows;
      state.filteredRows = [...rows];
      state.filters = {};

      state.sort = {
        columnId: null,
        direction: "asc",
      };

      document.getElementById("csvte-filename").textContent = file.name;

      document.getElementById("csvte-workspace").style.display = "block";

      applyFilters();

      showMessage(
        `Berhasil membaca ${rows.length.toLocaleString()} baris dan ${headers.length} kolom.`,
      );
    } catch (error) {
      console.error("CSV Table Editor:", error);

      showMessage(`Gagal membaca CSV: ${error.message}`, "error");
    }
  };

  const resetEditor = () => {
    state.fileName = "";
    state.columns = [];
    state.rows = [];
    state.filteredRows = [];
    state.filters = {};

    state.sort = {
      columnId: null,
      direction: "asc",
    };

    const fileInput = document.getElementById("csvte-file");
    const workspace = document.getElementById("csvte-workspace");
    const fileName = document.getElementById("csvte-filename");

    if (fileInput) fileInput.value = "";
    if (workspace) workspace.style.display = "none";
    if (fileName) fileName.textContent = "Belum ada file";

    hideFilterMenu();

    showMessage("Data berhasil direset.");
  };

  const initCSVTableEditor = () => {
    const root = document.getElementById("csvte-root");

    if (!root) {
      console.error("CSV Table Editor: root element tidak ditemukan.");
      return;
    }

    // Prevent duplicate initialization on the same DOM element.
    if (root.dataset.initialized === "true") {
      return;
    }

    root.dataset.initialized = "true";

    root.querySelector("#csvte-file").addEventListener("change", (event) => {
      const file = event.target.files[0];

      if (file) {
        loadCSV(file);
      }
    });

    root.querySelector("#csvte-reset").addEventListener("click", resetEditor);

    root.querySelector("#csvte-export").addEventListener("click", exportExcel);

    root.querySelector("#csvte-clear-filters").addEventListener("click", () => {
      state.filters = {};

      applyFilters();
      showMessage("Semua filter berhasil dihapus.");
    });

    root.querySelector("#csvte-thead").addEventListener("click", (event) => {
      const sortButton = event.target.closest("[data-sort]");
      const filterButton = event.target.closest("[data-filter]");
      const renameButton = event.target.closest("[data-rename]");
      const deleteButton = event.target.closest("[data-delete]");

      if (sortButton) {
        sortColumn(sortButton.dataset.sort);
      }

      if (filterButton) {
        openFilterMenu(filterButton.dataset.filter, filterButton);
      }

      if (renameButton) {
        renameColumn(renameButton.dataset.rename);
      }

      if (deleteButton) {
        deleteColumn(deleteButton.dataset.delete);
      }
    });

    root.querySelector("#csvte-tbody").addEventListener("dblclick", (event) => {
      const cell = event.target.closest("td[data-row]");

      if (cell) {
        handleCellEdit(cell);
      }
    });

    // Filter menu click handling is scoped to this editor instance.
    root.addEventListener("click", (event) => {
      const menu = root.querySelector("#csvte-filter-menu");

      if (!menu || menu.style.display === "none") {
        return;
      }

      if (
        !menu.contains(event.target) &&
        !event.target.closest("[data-filter]")
      ) {
        hideFilterMenu();
      }
    });
  };

  return {
    renderCSVTableEditor,
    initCSVTableEditor,
  };
})();

function renderCSVTableEditor() {
  return CSVTableEditor.renderCSVTableEditor();
}

function initCSVTableEditor() {
  CSVTableEditor.initCSVTableEditor();
}
