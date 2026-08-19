let selectedCsvFile = null;


/**
 * Render Extract Value page
 */
function renderExtractValue() {

    return `
        <div class="card">

            <h2>Extract Value</h2>

            <p class="description">
                Upload a CSV file and extract distinct values
                based on the specified key.
            </p>


            <!-- File Upload -->

            <div class="form-group">

                <label for="csvFile">
                    CSV File
                </label>

                <div class="file-upload">

                    <input
                        type="file"
                        id="csvFile"
                        accept=".csv,text/csv"
                    >

                    <div
                        id="fileInfo"
                        class="file-info"
                    >
                        No file selected
                    </div>

                </div>

            </div>


            <!-- Search Key -->

            <div class="form-group">

                <label for="searchKey">
                    Search Key
                </label>

                <input
                    type="text"
                    id="searchKey"
                    placeholder="Example: ecOrderCode"
                    autocomplete="off"
                >

                <small>
                    Example:
                    ecOrderCode
                </small>

            </div>


            <!-- Actions -->

            <div class="actions">

                <button
                    id="processButton"
                    disabled
                >
                    Process CSV
                </button>

                <button
                    id="clearButton"
                    class="button-secondary"
                >
                    Clear
                </button>

            </div>

        </div>


        <!-- Result -->

        <div class="card">

            <div class="result-header">

                <h2>Result</h2>

                <span id="resultCount">
                    0 result
                </span>

            </div>


            <textarea
                id="result"
                readonly
                placeholder="Result will appear here..."
            ></textarea>


            <div class="result-actions">

                <button
                    id="copyButton"
                    class="button-secondary"
                    disabled
                >
                    Copy
                </button>


                <button
                    id="downloadButton"
                    class="button-secondary"
                    disabled
                >
                    Download
                </button>

            </div>

        </div>
    `;
}


/**
 * Initialize Extract Value page
 */
function initExtractValue() {

    selectedCsvFile = null;

    const csvFile =
        document.getElementById("csvFile");

    const searchKey =
        document.getElementById("searchKey");

    const processButton =
        document.getElementById("processButton");

    const clearButton =
        document.getElementById("clearButton");

    const copyButton =
        document.getElementById("copyButton");

    const downloadButton =
        document.getElementById("downloadButton");


    /*
     * File selected
     */

    csvFile.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) {

            selectedCsvFile = null;

            updateExtractButton();

            return;
        }


        /*
         * CSV validation
         */

        const isCsv =
            file.name
                .toLowerCase()
                .endsWith(".csv");


        if (!isCsv) {

            alert("Only CSV files are allowed.");

            this.value = "";

            selectedCsvFile = null;

            updateExtractButton();

            return;
        }


        selectedCsvFile = file;


        const fileInfo =
            document.getElementById("fileInfo");


        const size =
            formatFileSize(file.size);


        fileInfo.innerHTML = `
            <strong>${escapeHtml(file.name)}</strong>
            <span>${size}</span>
        `;


        updateExtractButton();

    });


    /*
     * Search key
     */

    searchKey.addEventListener(
        "input",
        updateExtractButton
    );


    /*
     * Process
     */

    processButton.addEventListener(
        "click",
        processExtractValue
    );


    /*
     * Clear
     */

    clearButton.addEventListener(
        "click",
        clearExtractValue
    );


    /*
     * Copy
     */

    copyButton.addEventListener(
        "click",
        async function () {

            const result =
                document.getElementById("result");

            if (!result.value) {
                return;
            }

            await navigator.clipboard.writeText(
                result.value
            );

            copyButton.textContent = "Copied";

            setTimeout(() => {
                copyButton.textContent = "Copy";
            }, 1500);

        }
    );


    /*
     * Download
     */

    downloadButton.addEventListener(
        "click",
        downloadResult
    );

}


/**
 * Update process button
 */
function updateExtractButton() {

    const processButton =
        document.getElementById("processButton");

    if (!processButton) {
        return;
    }


    const searchKey =
        document.getElementById("searchKey");


    processButton.disabled =
        !selectedCsvFile ||
        !searchKey ||
        !searchKey.value.trim();

}


/**
 * Process CSV
 */
async function processExtractValue() {

    const result =
        document.getElementById("result");

    const resultCount =
        document.getElementById("resultCount");

    const processButton =
        document.getElementById("processButton");

    const key =
        document
            .getElementById("searchKey")
            .value
            .trim();


    if (!selectedCsvFile || !key) {
        return;
    }


    processButton.disabled = true;

    processButton.textContent =
        "Processing...";


    result.value = "";

    resultCount.textContent =
        "Processing...";


    try {

        const text =
            await selectedCsvFile.text();


        const values =
            extractDistinctValues(
                text,
                key
            );


        result.value =
            values.join("\n");


        resultCount.textContent =
            `${values.length} result`;


        document.getElementById(
            "copyButton"
        ).disabled = values.length === 0;


        document.getElementById(
            "downloadButton"
        ).disabled = values.length === 0;


    } catch (error) {

        console.error(error);

        resultCount.textContent =
            "Error";

        alert(
            "Failed to process CSV."
        );

    }


    processButton.disabled = false;

    processButton.textContent =
        "Process CSV";

    updateExtractButton();

}


/**
 * Extract distinct values
 */
function extractDistinctValues(
    csvText,
    key
) {

    const uniqueValues =
        new Set();


    /*
     * CSV line handling
     */

    const lines =
        csvText.split(/\r?\n/);


    /*
     * Skip header
     */

    for (
        let i = 1;
        i < lines.length;
        i++
    ) {

        let line = lines[i];


        if (!line.trim()) {
            continue;
        }


        /*
         * Remove backslash
         */

        line =
            line.replace(/\\/g, "");


        /*
         * Remove double quote
         */

        line =
            line.replace(/"/g, "");


        /*
         * Find key:
         *
         * ecOrderCode:xxx
         */

        const search =
            `${key}:`;


        const start =
            line.indexOf(search);


        if (start === -1) {
            continue;
        }


        const valueStart =
            start + search.length;


        /*
         * Find next comma
         */

        const end =
            line.indexOf(
                ",",
                valueStart
            );


        let value;


        if (end === -1) {

            value =
                line.substring(
                    valueStart
                );

        } else {

            value =
                line.substring(
                    valueStart,
                    end
                );

        }

        value =
            value.replace(/}/g, "");
        value =
            value.replace(/{/g, "");
        value =
            value.trim();


        if (value) {
            uniqueValues.add(value);
        }

    }


    return [
        ...uniqueValues
    ];

}


/**
 * Clear
 */
function clearExtractValue() {

    const csvFile =
        document.getElementById("csvFile");

    const searchKey =
        document.getElementById("searchKey");

    const result =
        document.getElementById("result");

    const resultCount =
        document.getElementById("resultCount");

    const fileInfo =
        document.getElementById("fileInfo");


    csvFile.value = "";

    searchKey.value = "";

    result.value = "";

    resultCount.textContent =
        "0 result";

    fileInfo.textContent =
        "No file selected";


    document.getElementById(
        "copyButton"
    ).disabled = true;


    document.getElementById(
        "downloadButton"
    ).disabled = true;


    selectedCsvFile = null;

    updateExtractButton();

}


/**
 * Download result
 */
function downloadResult() {

    const result =
        document.getElementById("result");


    if (!result.value) {
        return;
    }


    const blob =
        new Blob(
            [result.value],
            {
                type: "text/plain"
            }
        );


    const url =
        URL.createObjectURL(blob);


    const link =
        document.createElement("a");


    link.href = url;

    link.download =
        "result.txt";


    link.click();


    URL.revokeObjectURL(url);

}


/**
 * Format file size
 */
function formatFileSize(bytes) {

    if (bytes < 1024) {
        return `${bytes} B`;
    }


    if (bytes < 1024 * 1024) {
        return `${(
            bytes / 1024
        ).toFixed(2)} KB`;
    }


    return `${(
        bytes /
        (1024 * 1024)
    ).toFixed(2)} MB`;

}


/**
 * Escape HTML
 */
function escapeHtml(value) {

    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}