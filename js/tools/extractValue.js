let selectedCsvFile = null;


/**
 * Render Extract Value page
 */
function renderExtractValue() {

    return `
        <div class="card">

            <h2>Extract Value</h2>

            <p class="description">
                Extract distinct values from CSV data
                or directly from text input.
            </p>


            <!-- =========================
                 INPUT SOURCE
            ========================== -->

            <div class="form-group">

                <label>
                    Input Source
                </label>

                <div class="source-selector">

                    <button
                        type="button"
                        class="source-button active"
                        data-source="csv"
                        id="csvSourceButton"
                    >
                        CSV File
                    </button>

                    <button
                        type="button"
                        class="source-button"
                        data-source="text"
                        id="textSourceButton"
                    >
                        Text Input
                    </button>

                </div>

            </div>


            <!-- =========================
                 CSV INPUT
            ========================== -->

            <div
                id="csvInputSection"
                class="input-source-section"
            >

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

            </div>


            <!-- =========================
                 TEXT INPUT
            ========================== -->

            <div
                id="textInputSection"
                class="input-source-section"
                style="display: none;"
            >

                <div class="form-group">

                    <label for="textInput">
                        Input Text
                    </label>

                    <textarea
                        id="textInput"
                        class="input-textarea"
                        placeholder="Paste your data here..."
                    ></textarea>

                </div>

            </div>


            <!-- =========================
                 SEARCH KEY
            ========================== -->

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
                    Example: ecOrderCode
                </small>

            </div>


            <!-- =========================
                 ACTIONS
            ========================== -->

            <div class="actions">

                <button
                    id="processButton"
                    disabled
                >
                    Process
                </button>

                <button
                    id="clearButton"
                    class="button-secondary"
                >
                    Clear
                </button>

            </div>

        </div>


        <!-- =========================
             RESULT
        ========================== -->

        <div class="card">

            <div class="result-header">

                <h2>
                    Result
                </h2>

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

    let inputSource = "csv";


    const csvFile =
        document.getElementById("csvFile");

    const searchKey =
        document.getElementById("searchKey");

    const textInput =
        document.getElementById("textInput");

    const processButton =
        document.getElementById("processButton");

    const clearButton =
        document.getElementById("clearButton");

    const copyButton =
        document.getElementById("copyButton");

    const downloadButton =
        document.getElementById("downloadButton");

    const csvSourceButton =
        document.getElementById("csvSourceButton");

    const textSourceButton =
        document.getElementById("textSourceButton");

    const csvInputSection =
        document.getElementById("csvInputSection");

    const textInputSection =
        document.getElementById("textInputSection");


    /*
     * Change input source
     */

    csvSourceButton.addEventListener(
        "click",
        function () {

            inputSource = "csv";

            csvInputSection.style.display =
                "block";

            textInputSection.style.display =
                "none";

            csvSourceButton.classList.add(
                "active"
            );

            textSourceButton.classList.remove(
                "active"
            );

            updateExtractButton();

        }
    );


    textSourceButton.addEventListener(
        "click",
        function () {

            inputSource = "text";

            csvInputSection.style.display =
                "none";

            textInputSection.style.display =
                "block";

            csvSourceButton.classList.remove(
                "active"
            );

            textSourceButton.classList.add(
                "active"
            );

            updateExtractButton();

        }
    );


    /*
     * CSV file
     */

    csvFile.addEventListener(
        "change",
        function () {

            const file = this.files[0];


            if (!file) {

                selectedCsvFile = null;

                updateExtractButton();

                return;

            }


            const isCsv =
                file.name
                    .toLowerCase()
                    .endsWith(".csv");


            if (!isCsv) {

                alert(
                    "Only CSV files are allowed."
                );

                this.value = "";

                selectedCsvFile = null;

                updateExtractButton();

                return;

            }


            selectedCsvFile = file;


            const fileInfo =
                document.getElementById(
                    "fileInfo"
                );


            fileInfo.innerHTML = `
                <strong>
                    ${escapeHtml(file.name)}
                </strong>

                <span>
                    ${formatFileSize(file.size)}
                </span>
            `;


            updateExtractButton();

        }
    );


    /*
     * Text input
     */

    textInput.addEventListener(
        "input",
        updateExtractButton
    );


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
        function () {

            processExtractValue(
                inputSource
            );

        }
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
                document.getElementById(
                    "result"
                );


            if (!result.value) {
                return;
            }


            await navigator.clipboard.writeText(
                result.value
            );


            copyButton.textContent =
                "Copied";


            setTimeout(() => {

                copyButton.textContent =
                    "Copy";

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
        document.getElementById(
            "processButton"
        );


    if (!processButton) {
        return;
    }


    const searchKey =
        document.getElementById(
            "searchKey"
        );


    const csvFile =
        document.getElementById(
            "csvFile"
        );


    const textInput =
        document.getElementById(
            "textInput"
        );


    const csvSourceButton =
        document.getElementById(
            "csvSourceButton"
        );


    if (!searchKey) {
        processButton.disabled = true;
        return;
    }


    const keyValid =
        searchKey.value.trim().length > 0;


    const csvSelected =
        csvFile &&
        csvFile.files.length > 0;


    const textEntered =
        textInput &&
        textInput.value.trim().length > 0;


    const usingCsv =
        csvSourceButton &&
        csvSourceButton.classList.contains(
            "active"
        );


    if (usingCsv) {

        processButton.disabled =
            !csvSelected ||
            !keyValid;

    } else {

        processButton.disabled =
            !textEntered ||
            !keyValid;

    }

}


/**
 * Process CSV
 */
async function processExtractValue(
    inputSource
) {

    const result =
        document.getElementById(
            "result"
        );

    const resultCount =
        document.getElementById(
            "resultCount"
        );

    const processButton =
        document.getElementById(
            "processButton"
        );

    const key =
        document
            .getElementById("searchKey")
            .value
            .trim();


    if (!key) {
        return;
    }


    processButton.disabled = true;

    processButton.textContent =
        "Processing...";


    result.value = "";

    resultCount.textContent =
        "Processing...";


    try {

        let text;


        /*
         * CSV
         */

        if (inputSource === "csv") {

            if (!selectedCsvFile) {
                return;
            }


            text =
                await selectedCsvFile.text();

        }


        /*
         * Text
         */

        else {

            text =
                document
                    .getElementById(
                        "textInput"
                    )
                    .value;

        }


        /*
         * Extract
         */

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
        ).disabled =
            values.length === 0;


        document.getElementById(
            "downloadButton"
        ).disabled =
            values.length === 0;


    } catch (error) {

        console.error(error);

        resultCount.textContent =
            "Error";

        alert(
            "Failed to process input."
        );

    }


    processButton.disabled = false;

    processButton.textContent =
        "Process";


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
        line =
            line.replace(/ /g, "");
            console.log(line)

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

    const textInput =
        document.getElementById("textInput");

    const result =
        document.getElementById("result");

    const resultCount =
        document.getElementById("resultCount");

    const fileInfo =
        document.getElementById("fileInfo");


    csvFile.value = "";

    searchKey.value = "";

    textInput.value = "";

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


    /*
     * Reset source to CSV
     */

    document.getElementById(
        "csvInputSection"
    ).style.display = "block";


    document.getElementById(
        "textInputSection"
    ).style.display = "none";


    document.getElementById(
        "csvSourceButton"
    ).classList.add("active");


    document.getElementById(
        "textSourceButton"
    ).classList.remove("active");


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