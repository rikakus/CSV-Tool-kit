/* =========================================================
   RETRIGGER TOOL
   ========================================================= */

let retriggerCsvFile = null;


/* =========================================================
   RENDER
   ========================================================= */

function renderRetrigger() {

    return `

        <!-- =================================================
             RETRIGGER EXTRACT
        ================================================== -->

        <div class="card">

            <h2>Retrigger Extract</h2>

            <p class="description">
                Extract Retrigger JSON from CSV or text input.
                The result contains the orderId and the complete
                Retrigger JSON without applying distinct.
            </p>


            <!-- SOURCE -->

            <div class="form-group">

                <label>Input Source</label>

                <div class="source-selector">

                    <button
                        type="button"
                        id="retriggerCsvButton"
                        class="source-button active"
                    >
                        CSV File
                    </button>

                    <button
                        type="button"
                        id="retriggerTextButton"
                        class="source-button"
                    >
                        Text Input
                    </button>

                </div>

            </div>


            <!-- CSV -->

            <div id="retriggerCsvSection">

                <div class="form-group">

                    <label>CSV File</label>

                    <input
                        type="file"
                        id="retriggerCsvFile"
                        accept=".csv,text/csv"
                    >

                    <div
                        id="retriggerFileInfo"
                        class="file-info"
                    >
                        No file selected
                    </div>

                </div>

            </div>


            <!-- TEXT -->

            <div
                id="retriggerTextSection"
                style="display:none;"
            >

                <div class="form-group">

                    <label>Text Input</label>

                    <textarea
                        id="retriggerTextInput"
                        class="input-textarea"
                        placeholder="Paste log / JSON data here..."
                    ></textarea>

                </div>

            </div>


            <!-- ACTION -->

            <div class="actions">

                <button
                    id="retriggerProcessButton"
                    disabled
                >
                    Process
                </button>

                <button
                    id="retriggerClearButton"
                    class="button-secondary"
                >
                    Clear
                </button>

            </div>


            <!-- RESULT -->

            <div class="retrigger-result">

                <div class="result-header">

                    <h3>Result</h3>

                    <span id="retriggerResultCount">
                        0 result
                    </span>

                </div>

                <textarea
                    id="retriggerResult"
                    readonly
                    placeholder="Result will appear here..."
                ></textarea>

            </div>

        </div>


        <!-- =================================================
             VALIDATOR
        ================================================== -->

        <div class="card">

            <h2>Retrigger JSON Validator</h2>

            <p class="description">
                Validate one or multiple Retrigger JSON objects.
                The validator can also handle the output format
                from Retrigger Extract.
            </p>


            <div class="form-group">

                <label>JSON Input</label>

                <textarea
                    id="retriggerValidatorInput"
                    class="validator-input"
                    placeholder="Paste Retrigger JSON here..."
                ></textarea>

            </div>


            <div class="actions">

                <button
                    id="retriggerValidateButton"
                >
                    Validate
                </button>

                <button
                    id="retriggerValidatorClearButton"
                    class="button-secondary"
                >
                    Clear
                </button>

            </div>


            <div
                id="retriggerValidationResult"
                class="validation-result"
            ></div>

        </div>

    `;
}


/* =========================================================
   INITIALIZE
   ========================================================= */

function initRetrigger() {

    retriggerCsvFile = null;


    const csvButton =
        document.getElementById(
            "retriggerCsvButton"
        );

    const textButton =
        document.getElementById(
            "retriggerTextButton"
        );


    const csvSection =
        document.getElementById(
            "retriggerCsvSection"
        );

    const textSection =
        document.getElementById(
            "retriggerTextSection"
        );


    /*
     * CSV MODE
     */

    csvButton.addEventListener(
        "click",
        function () {

            csvSection.style.display =
                "block";

            textSection.style.display =
                "none";


            csvButton.classList.add(
                "active"
            );

            textButton.classList.remove(
                "active"
            );


            updateRetriggerButton();

        }
    );


    /*
     * TEXT MODE
     */

    textButton.addEventListener(
        "click",
        function () {

            csvSection.style.display =
                "none";

            textSection.style.display =
                "block";


            csvButton.classList.remove(
                "active"
            );

            textButton.classList.add(
                "active"
            );


            updateRetriggerButton();

        }
    );


    /*
     * FILE
     */

    document
        .getElementById(
            "retriggerCsvFile"
        )
        .addEventListener(
            "change",
            function () {

                const file =
                    this.files[0];


                if (!file) {

                    retriggerCsvFile =
                        null;

                    updateRetriggerButton();

                    return;

                }


                if (
                    !file.name
                        .toLowerCase()
                        .endsWith(".csv")
                ) {

                    alert(
                        "Only CSV files are allowed."
                    );

                    this.value = "";

                    retriggerCsvFile =
                        null;

                    updateRetriggerButton();

                    return;

                }


                retriggerCsvFile =
                    file;


                document.getElementById(
                    "retriggerFileInfo"
                ).textContent =
                    file.name;


                updateRetriggerButton();

            }
        );


    /*
     * TEXT
     */

    document
        .getElementById(
            "retriggerTextInput"
        )
        .addEventListener(
            "input",
            updateRetriggerButton
        );


    /*
     * PROCESS
     */

    document
        .getElementById(
            "retriggerProcessButton"
        )
        .addEventListener(
            "click",
            processRetrigger
        );


    /*
     * CLEAR
     */

    document
        .getElementById(
            "retriggerClearButton"
        )
        .addEventListener(
            "click",
            clearRetrigger
        );


    /*
     * VALIDATOR
     */

    document
        .getElementById(
            "retriggerValidateButton"
        )
        .addEventListener(
            "click",
            validateRetriggerInput
        );


    /*
     * VALIDATOR CLEAR
     */

    document
        .getElementById(
            "retriggerValidatorClearButton"
        )
        .addEventListener(
            "click",
            function () {

                document.getElementById(
                    "retriggerValidatorInput"
                ).value = "";


                document.getElementById(
                    "retriggerValidationResult"
                ).innerHTML = "";

            }
        );

}


/* =========================================================
   BUTTON STATE
   ========================================================= */

function updateRetriggerButton() {

    const button =
        document.getElementById(
            "retriggerProcessButton"
        );


    if (!button) {
        return;
    }


    const csvMode =
        document
            .getElementById(
                "retriggerCsvButton"
            )
            .classList
            .contains("active");


    const text =
        document
            .getElementById(
                "retriggerTextInput"
            )
            .value
            .trim();


    const valid =
        csvMode
            ? !!retriggerCsvFile
            : text.length > 0;


    button.disabled =
        !valid;

}


/* =========================================================
   PROCESS
   ========================================================= */

async function processRetrigger() {

    const button =
        document.getElementById(
            "retriggerProcessButton"
        );


    const result =
        document.getElementById(
            "retriggerResult"
        );


    const count =
        document.getElementById(
            "retriggerResultCount"
        );


    const csvMode =
        document
            .getElementById(
                "retriggerCsvButton"
            )
            .classList
            .contains("active");


    button.disabled = true;

    button.textContent =
        "Processing...";


    try {

        let text = "";


        if (csvMode) {

            text =
                await retriggerCsvFile.text();

        } else {

            text =
                document
                    .getElementById(
                        "retriggerTextInput"
                    )
                    .value;

        }


        const records =
            extractRetriggerRecords(
                text
            );


        const output =
            records
                .map(
                    record => {

                        return (
                            record.orderId
                            + "\n"
                            + record.json
                        );

                    }
                )
                .join("\n");


        result.value =
            output;


        count.textContent =
            `${records.length} result`;


    } catch (error) {

        console.error(
            "Retrigger error:",
            error
        );


        result.value = "";


        count.textContent =
            "Error";


        alert(
            error.message
        );

    }


    button.textContent =
        "Process";


    updateRetriggerButton();

}


/* =========================================================
   EXTRACT RETRIGGER RECORDS
   ========================================================= */

function extractRetriggerRecords(text) {

    const results = [];


    /*
     * First try to extract JSON objects
     * directly from the raw text.
     */

    const candidates =
        findJsonObjects(
            text
        );


    for (
        const candidate of candidates
    ) {

        const json =
            normalizeJsonCandidate(
                candidate
            );


        if (!json) {
            continue;
        }


        if (
            !isRetriggerJson(
                json
            )
        ) {

            continue;

        }


        let parsed;

        try {

            parsed =
                JSON.parse(
                    json
                );

        } catch {

            continue;

        }


        const orderId =
            extractOrderId(
                parsed
            );


        /*
         * Do not distinct.
         */

        results.push({

            orderId,

            json

        });

    }


    return results;

}


/* =========================================================
   FIND JSON OBJECTS
   ========================================================= */

function findJsonObjects(text) {

    const results = [];


    let start = -1;

    let depth = 0;

    let inString = false;

    let escaped = false;


    for (
        let i = 0;
        i < text.length;
        i++
    ) {

        const char =
            text[i];


        /*
         * STRING
         */

        if (inString) {

            if (escaped) {

                escaped = false;

                continue;

            }


            if (
                char === "\\"
            ) {

                escaped = true;

                continue;

            }


            if (
                char === '"'
            ) {

                inString = false;

            }


            continue;

        }


        /*
         * START STRING
         */

        if (
            char === '"'
        ) {

            inString = true;

            continue;

        }


        /*
         * START OBJECT
         */

        if (
            char === "{"
        ) {

            if (
                depth === 0
            ) {

                start = i;

            }

            depth++;

            continue;

        }


        /*
         * END OBJECT
         */

        if (
            char === "}"
        ) {

            if (
                depth > 0
            ) {

                depth--;

            }


            if (
                depth === 0 &&
                start !== -1
            ) {

                results.push(
                    text.slice(
                        start,
                        i + 1
                    )
                );


                start = -1;

            }

        }

    }


    return results;

}


/* =========================================================
   NORMALIZE JSON
   ========================================================= */

function normalizeJsonCandidate(
    candidate
) {

    let value =
        candidate.trim();


    /*
     * Attempt #1
     */

    let parsed =
        tryParseJson(
            value
        );


    if (parsed) {

        return JSON.stringify(
            parsed
        );

    }


    /*
     * Attempt #2
     *
     * CSV escaped quote:
     *
     * "" -> "
     */

    value =
        value.replace(
            /""/g,
            '"'
        );


    parsed =
        tryParseJson(
            value
        );


    if (parsed) {

        return JSON.stringify(
            parsed
        );

    }


    /*
     * Attempt #3
     *
     * Escaped quote:
     *
     * \" -> "
     */

    value =
        value.replace(
            /\\"/g,
            '"'
        );


    parsed =
        tryParseJson(
            value
        );


    if (parsed) {

        return JSON.stringify(
            parsed
        );

    }


    /*
     * Attempt #4
     *
     * CSV quote + escaped quote.
     */

    value =
        value
            .replace(
                /""/g,
                '"'
            )
            .replace(
                /\\"/g,
                '"'
            );


    parsed =
        tryParseJson(
            value
        );


    if (parsed) {

        return JSON.stringify(
            parsed
        );

    }


    return null;

}


/* =========================================================
   SAFE JSON PARSE
   ========================================================= */

function tryParseJson(
    value
) {

    try {

        return JSON.parse(
            value
        );

    } catch {

        return null;

    }

}


/* =========================================================
   CHECK RETRIGGER JSON
   ========================================================= */

function isRetriggerJson(
    jsonText
) {

    let json;


    try {

        json =
            JSON.parse(
                jsonText
            );

    } catch {

        return false;

    }


    if (
        !json ||
        typeof json !== "object" ||
        Array.isArray(json)
    ) {

        return false;

    }


    const required = [

        "dataJson",
        "instanceName",
        "operationType",
        "retryCount",
        "sendDate",
        "tenantId",
        "topicCode",
        "traceId"

    ];


    return required.every(
        key =>
            Object.prototype
                .hasOwnProperty
                .call(
                    json,
                    key
                )
    );

}


/* =========================================================
   EXTRACT ORDER ID
   ========================================================= */

function extractOrderId(
    json
) {

    if (
        typeof json.dataJson !==
        "string"
    ) {

        return "";

    }


    let data;


    try {

        data =
            JSON.parse(
                json.dataJson
            );

    } catch {

        /*
         * dataJson may still contain
         * doubled quotes.
         */

        try {

            data =
                JSON.parse(
                    json.dataJson
                        .replace(
                            /""/g,
                            '"'
                        )
                );

            } catch {

                return "";

            }

    }


    if (
        data.orderId === undefined ||
        data.orderId === null
    ) {

        return "";

    }


    return String(
        data.orderId
    );

}


/* =========================================================
   VALIDATOR
   ========================================================= */

function validateRetriggerInput() {

    const input =
        document
            .getElementById(
                "retriggerValidatorInput"
            )
            .value
            .trim();


    const result =
        document
            .getElementById(
                "retriggerValidationResult"
            );


    if (!input) {

        result.innerHTML = `

            <div class="validation-error">

                No JSON input provided.

            </div>

        `;

        return;

    }


    try {

        const records =
            extractValidatorRecords(
                input
            );


        if (
            records.length === 0
        ) {

            throw new Error(
                "No Retrigger JSON found."
            );

        }


        let valid = 0;

        let invalid = 0;


        const html =
            records
                .map(
                    (record, index) => {

                        const validation =
                            validateRetriggerObject(
                                record
                            );


                        if (
                            validation.valid
                        ) {

                            valid++;

                        } else {

                            invalid++;

                        }


                        return renderValidatorResult(
                            index + 1,
                            validation
                        );

                    }
                )
                .join("");


        result.innerHTML = `

            <div class="validation-summary">

                <strong>
                    ${valid} valid
                </strong>

                <span>
                    ${invalid} invalid
                </span>

            </div>

            ${html}

        `;

    } catch (error) {

        result.innerHTML = `

            <div class="validation-error">

                ${escapeHtml(
                    error.message
                )}

            </div>

        `;

    }

}


/* =========================================================
   VALIDATOR RECORD EXTRACTION
   ========================================================= */

function extractValidatorRecords(
    input
) {

    const results = [];


    /*
     * Find every JSON object.
     */

    const candidates =
        findJsonObjects(
            input
        );


    for (
        const candidate of candidates
    ) {

        const normalized =
            normalizeJsonCandidate(
                candidate
            );


        if (!normalized) {
            continue;
        }


        let parsed;

        try {

            parsed =
                JSON.parse(
                    normalized
                );

        } catch {

            continue;

        }


        /*
         * Only accept Retrigger JSON.
         */

        if (
            isRetriggerObject(
                parsed
            )
        ) {

            results.push(
                parsed
            );

        }

    }


    return results;

}


/* =========================================================
   RETRIGGER OBJECT CHECK
   ========================================================= */

function isRetriggerObject(
    json
) {

    if (
        !json ||
        typeof json !== "object"
    ) {

        return false;

    }


    const required = [

        "dataJson",
        "instanceName",
        "operationType",
        "retryCount",
        "sendDate",
        "tenantId",
        "topicCode",
        "traceId"

    ];


    return required.every(
        key =>
            Object.prototype
                .hasOwnProperty
                .call(
                    json,
                    key
                )
    );

}


/* =========================================================
   VALIDATE OBJECT
   ========================================================= */

function validateRetriggerObject(
    json
) {

    const errors = [];


    const fields = {

        dataJson: "string",

        instanceName: "string",

        operationType: "string",

        retryCount: "number",

        sendDate: "number",

        tenantId: "number",

        topicCode: "string",

        traceId: "string"

    };


    /*
     * Top level
     */

    for (
        const [field, type]
        of Object.entries(fields)
    ) {

        if (
            !Object.prototype
                .hasOwnProperty
                .call(
                    json,
                    field
                )
        ) {

            errors.push(
                `Missing field: ${field}`
            );

            continue;

        }


        if (
            typeof json[field] !==
            type
        ) {

            errors.push(
                `${field} must be ${type}`
            );

        }

    }


    /*
     * dataJson
     */

    if (
        typeof json.dataJson ===
        "string"
    ) {

        let data;


        try {

            data =
                JSON.parse(
                    json.dataJson
                );

        } catch {

            try {

                data =
                    JSON.parse(
                        json.dataJson
                            .replace(
                                /""/g,
                                '"'
                            )
                    );

            } catch {

                errors.push(
                    "dataJson is not valid JSON"
                );


                data = null;

            }

        }


        if (data) {

            const dataFields = {

                totalAmount: "number",

                orderId: "number",

                saleChannel: "string",

                paymentWay: "string",

                userId: "number",

                parentId: "string"

            };


            for (
                const [field, type]
                of Object.entries(
                    dataFields
                )
            ) {

                if (
                    !Object.prototype
                        .hasOwnProperty
                        .call(
                            data,
                            field
                        )
                ) {

                    errors.push(
                        `dataJson missing field: ${field}`
                    );

                    continue;

                }


                if (
                    typeof data[field] !==
                    type
                ) {

                    errors.push(
                        `dataJson.${field} must be ${type}`
                    );

                }

            }

        }

    }


    return {

        valid:
            errors.length === 0,

        errors

    };

}


/* =========================================================
   VALIDATOR RESULT
   ========================================================= */

function renderValidatorResult(
    index,
    validation
) {

    if (
        validation.valid
    ) {

        return `

            <div class="validation-item valid">

                <div class="validation-status">
                    VALID
                </div>

                JSON #${index}
                has the correct Retrigger format.

            </div>

        `;

    }


    return `

        <div class="validation-item invalid">

            <div class="validation-status">
                INVALID
            </div>

            JSON #${index}

            <ul>

                ${validation.errors
                    .map(
                        error =>
                            `
                            <li>
                                ${escapeHtml(
                                    error
                                )}
                            </li>
                            `
                    )
                    .join("")}

            </ul>

        </div>

    `;

}


/* =========================================================
   CLEAR
   ========================================================= */

function clearRetrigger() {

    const file =
        document.getElementById(
            "retriggerCsvFile"
        );


    if (file) {

        file.value = "";

    }


    document.getElementById(
        "retriggerTextInput"
    ).value = "";


    document.getElementById(
        "retriggerResult"
    ).value = "";


    document.getElementById(
        "retriggerResultCount"
    ).textContent =
        "0 result";


    document.getElementById(
        "retriggerFileInfo"
    ).textContent =
        "No file selected";


    retriggerCsvFile =
        null;


    updateRetriggerButton();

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