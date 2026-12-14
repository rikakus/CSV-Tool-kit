/* =========================================================
   CSV TO EXCEL
   ========================================================= */

let csvToExcelFile = null;


/* =========================================================
   RENDER
   ========================================================= */

function renderCsvToExcel() {

    return `

        <div class="card">

            <h2>CSV to Excel</h2>

            <p class="description">
                Convert CSV data into an Excel file.
                Values are separated according to CSV quotes
                and commas.
            </p>


            <div class="form-group">

                <label>
                    CSV File
                </label>

                <input
                    type="file"
                    id="csvToExcelFile"
                    accept=".csv,text/csv"
                >

                <div
                    id="csvToExcelFileInfo"
                    class="file-info"
                >
                    No file selected
                </div>

            </div>


            <div class="actions">

                <button
                    id="csvToExcelProcessButton"
                    disabled
                >
                    Convert to Excel
                </button>

                <button
                    id="csvToExcelClearButton"
                    class="button-secondary"
                >
                    Clear
                </button>

            </div>


            <div
                id="csvToExcelStatus"
                class="csv-excel-status"
            ></div>

        </div>

    `;
}


/* =========================================================
   INITIALIZE
   ========================================================= */

function initCsvToExcel() {

    csvToExcelFile = null;


    const fileInput =
        document.getElementById(
            "csvToExcelFile"
        );


    const processButton =
        document.getElementById(
            "csvToExcelProcessButton"
        );


    const clearButton =
        document.getElementById(
            "csvToExcelClearButton"
        );


    fileInput.addEventListener(
        "change",
        function () {

            const file =
                this.files[0];


            if (!file) {

                csvToExcelFile = null;

                updateCsvToExcelButton();

                return;

            }


            /*
             * Only CSV
             */

            if (
                !file.name
                    .toLowerCase()
                    .endsWith(".csv")
            ) {

                alert(
                    "Only CSV files are allowed."
                );

                this.value = "";

                csvToExcelFile = null;

                updateCsvToExcelButton();

                return;

            }


            csvToExcelFile =
                file;


            document.getElementById(
                "csvToExcelFileInfo"
            ).textContent =
                file.name;


            document.getElementById(
                "csvToExcelStatus"
            ).innerHTML = "";


            updateCsvToExcelButton();

        }
    );


    processButton.addEventListener(
        "click",
        processCsvToExcel
    );


    clearButton.addEventListener(
        "click",
        clearCsvToExcel
    );

}


/* =========================================================
   BUTTON STATE
   ========================================================= */

function updateCsvToExcelButton() {

    const button =
        document.getElementById(
            "csvToExcelProcessButton"
        );


    if (!button) {
        return;
    }


    button.disabled =
        !csvToExcelFile;

}


/* =========================================================
   PROCESS
   ========================================================= */

async function processCsvToExcel() {

    if (!csvToExcelFile) {
        return;
    }


    const button =
        document.getElementById(
            "csvToExcelProcessButton"
        );


    const status =
        document.getElementById(
            "csvToExcelStatus"
        );


    button.disabled = true;

    button.textContent =
        "Processing...";


    status.innerHTML = "";


    try {

        /*
         * Read CSV as text
         */

        const text =
            await csvToExcelFile.text();


        /*
         * Parse CSV
         */

        const rows =
            parseCsv(
                text
            );


        if (
            rows.length === 0
        ) {

            throw new Error(
                "CSV file is empty."
            );

        }


        /*
         * Convert to Excel
         */

        const worksheet =
            XLSX.utils.aoa_to_sheet(
                rows
            );


        const workbook =
            XLSX.utils.book_new();


        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Sheet1"
        );


        /*
         * Generate filename
         */

        const originalName =
            csvToExcelFile.name
                .replace(
                    /\.csv$/i,
                    ""
                );


        const filename =
            `${originalName}.xlsx`;


        /*
         * Download
         */

        XLSX.writeFile(
            workbook,
            filename
        );


        status.innerHTML = `

            <div class="csv-excel-success">

                Successfully converted.

                <br>

                ${rows.length} rows
                processed.

                <br>

                <strong>
                    ${escapeHtml(filename)}
                </strong>

            </div>

        `;


    } catch (error) {

        console.error(
            "CSV to Excel error:",
            error
        );


        status.innerHTML = `

            <div class="csv-excel-error">

                ${escapeHtml(
                    error.message
                )}

            </div>

        `;

    }


    button.textContent =
        "Convert to Excel";


    updateCsvToExcelButton();

}


/* =========================================================
   CSV PARSER
   =========================================================

   Handles:

   "A","B","C"

   "A","B, C","D"

   "A","B ""test""","C"

   "A","multi
   line","C"

   Separator:
   comma

   Quote:
   double quote
   ========================================================= */

function parseCsv(
    text
) {

    const rows = [];

    let row = [];

    let value = "";

    let insideQuotes = false;

    let i = 0;


    while (
        i < text.length
    ) {

        const char =
            text[i];


        /*
         * QUOTE
         */

        if (
            char === '"'
        ) {

            /*
             * Double quote inside
             * quoted value:
             *
             * ""
             *
             * means:
             *
             * "
             */

            if (
                insideQuotes &&
                text[i + 1] === '"'
            ) {

                value += '"';

                i += 2;

                continue;

            }


            /*
             * Open / close quote
             */

            insideQuotes =
                !insideQuotes;

            i++;

            continue;

        }


        /*
         * COMMA
         */

        if (
            char === "," &&
            !insideQuotes
        ) {

            row.push(
                value
            );

            value = "";

            i++;

            continue;

        }


        /*
         * NEW LINE
         */

        if (
            char === "\n" &&
            !insideQuotes
        ) {

            row.push(
                value
            );


            /*
             * Remove CR from
             * Windows CRLF
             */

            rows.push(
                row
            );


            row = [];

            value = "";

            i++;

            continue;

        }


        /*
         * Ignore CR outside
         * quoted field
         */

        if (
            char === "\r" &&
            !insideQuotes
        ) {

            i++;

            continue;

        }


        /*
         * Normal character
         */

        value += char;

        i++;

    }


    /*
     * Last value
     */

    if (
        value.length > 0 ||
        row.length > 0
    ) {

        row.push(
            value
        );


        rows.push(
            row
        );

    }


    return rows;

}


/* =========================================================
   CLEAR
   ========================================================= */

function clearCsvToExcel() {

    const fileInput =
        document.getElementById(
            "csvToExcelFile"
        );


    fileInput.value = "";


    document.getElementById(
        "csvToExcelFileInfo"
    ).textContent =
        "No file selected";


    document.getElementById(
        "csvToExcelStatus"
    ).innerHTML = "";


    csvToExcelFile =
        null;


    updateCsvToExcelButton();

}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeHtml(
    value
) {

    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}