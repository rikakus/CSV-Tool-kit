let gomUsernameFile = null;
let gomOrderFile = null;
let gomCouponFile = null;


/* =========================
   RENDER
========================= */

function renderGomPromotion() {

    return `
        <div class="card gom-card">

            <h2>
                GOM Staff Promotion
            </h2>

            <p class="description">
                Merge Username, Order, and Coupon CSV
                files into a Staff Promotion Excel file.
            </p>


            <!-- =========================
                 USERNAME
            ========================== -->

            <div class="form-group">

                <label for="gomUsernameFile">
                    Username CSV
                </label>

                <div class="file-upload">

                    <input
                        type="file"
                        id="gomUsernameFile"
                        accept=".csv,text/csv"
                    >

                    <div
                        id="gomUsernameInfo"
                        class="file-info"
                    >
                        No file selected
                    </div>

                </div>

            </div>


            <!-- =========================
                 ORDER
            ========================== -->

            <div class="form-group">

                <label for="gomOrderFile">
                    Order CSV
                </label>

                <div class="file-upload">

                    <input
                        type="file"
                        id="gomOrderFile"
                        accept=".csv,text/csv"
                    >

                    <div
                        id="gomOrderInfo"
                        class="file-info"
                    >
                        No file selected
                    </div>

                </div>

            </div>


            <!-- =========================
                 COUPON
            ========================== -->

            <div class="form-group">

                <label for="gomCouponFile">
                    Coupon CSV
                </label>

                <div class="file-upload">

                    <input
                        type="file"
                        id="gomCouponFile"
                        accept=".csv,text/csv"
                    >

                    <div
                        id="gomCouponInfo"
                        class="file-info"
                    >
                        No file selected
                    </div>

                </div>

            </div>


            <!-- =========================
                 TICKET NUMBER
            ========================== -->

            <div class="form-group">

                <label for="gomTicketNumber">
                    Ticket Number
                </label>

                <input
                    type="text"
                    id="gomTicketNumber"
                    placeholder="Example: 123456"
                    autocomplete="off"
                >

            </div>


            <!-- =========================
                 ACTIONS
            ========================== -->

            <div class="actions">

                <button
                    id="gomProcessButton"
                    disabled
                >
                    Process
                </button>

                <button
                    id="gomClearButton"
                    class="button-secondary"
                >
                    Clear
                </button>

            </div>


            <!-- =========================
                 STATUS
            ========================== -->

            <div
                id="gomStatus"
                class="gom-status"
            ></div>

        </div>
    `;
}


/* =========================
   INITIALIZE
========================= */

function initGomPromotion() {

    gomUsernameFile = null;
    gomOrderFile = null;
    gomCouponFile = null;


    const usernameInput =
        document.getElementById(
            "gomUsernameFile"
        );

    const orderInput =
        document.getElementById(
            "gomOrderFile"
        );

    const couponInput =
        document.getElementById(
            "gomCouponFile"
        );

    const ticketInput =
        document.getElementById(
            "gomTicketNumber"
        );


    usernameInput.addEventListener(
        "change",
        function () {

            gomUsernameFile =
                validateGomCsv(
                    this,
                    "gomUsernameInfo"
                );

            updateGomButton();

        }
    );


    orderInput.addEventListener(
        "change",
        function () {

            gomOrderFile =
                validateGomCsv(
                    this,
                    "gomOrderInfo"
                );

            updateGomButton();

        }
    );


    couponInput.addEventListener(
        "change",
        function () {

            gomCouponFile =
                validateGomCsv(
                    this,
                    "gomCouponInfo"
                );

            updateGomButton();

        }
    );


    ticketInput.addEventListener(
        "input",
        updateGomButton
    );


    document
        .getElementById("gomProcessButton")
        .addEventListener(
            "click",
            processGomPromotion
        );


    document
        .getElementById("gomClearButton")
        .addEventListener(
            "click",
            clearGomPromotion
        );

}


/* =========================
   CSV VALIDATION
========================= */

function validateGomCsv(
    input,
    infoId
) {

    const file = input.files[0];


    if (!file) {
        return null;
    }


    const isCsv =
        file.name
            .toLowerCase()
            .endsWith(".csv");


    if (!isCsv) {

        alert(
            "Only CSV files are allowed."
        );

        input.value = "";

        return null;
    }


    const info =
        document.getElementById(infoId);


    info.innerHTML = `
        <strong>
            ${escapeHtml(file.name)}
        </strong>

        <span>
            ${formatFileSize(file.size)}
        </span>
    `;


    return file;

}


/* =========================
   BUTTON STATE
========================= */

function updateGomButton() {

    const button =
        document.getElementById(
            "gomProcessButton"
        );


    const ticket =
        document.getElementById(
            "gomTicketNumber"
        );


    if (!button || !ticket) {
        return;
    }


    button.disabled =
        !gomUsernameFile ||
        !gomOrderFile ||
        !gomCouponFile ||
        !ticket.value.trim();

}


/* =========================
   PROCESS
========================= */

async function processGomPromotion() {

    const button =
        document.getElementById(
            "gomProcessButton"
        );

    const status =
        document.getElementById(
            "gomStatus"
        );

    const ticket =
        document
            .getElementById(
                "gomTicketNumber"
            )
            .value
            .trim();


    if (
        !gomUsernameFile ||
        !gomOrderFile ||
        !gomCouponFile ||
        !ticket
    ) {

        return;

    }


    button.disabled = true;

    button.textContent =
        "Processing...";


    status.textContent =
        "Reading CSV files...";


    try {

        const [
            usernameText,
            orderText,
            couponText
        ] = await Promise.all([

            gomUsernameFile.text(),
            gomOrderFile.text(),
            gomCouponFile.text()

        ]);


        status.textContent =
            "Parsing CSV files...";


        /*
         * IMPORTANT:
         *
         * All CSV values are kept
         * as strings.
         */

        const usernameRows =
            parseCsvAsText(
                usernameText
            );


        const orderRows =
            parseCsvAsText(
                orderText
            );


        const couponRows =
            parseCsvAsText(
                couponText
            );


        status.textContent =
            "Validating CSV headers...";


        validateGomHeaders(
            usernameRows,
            orderRows,
            couponRows
        );


        status.textContent =
            "Merging data...";


        const resultRows =
            mergeGomData(
                usernameRows,
                orderRows,
                couponRows
            );


        status.textContent =
            "Creating Excel file...";


        generateGomExcel(
            resultRows,
            ticket
        );


        status.textContent =
            `Completed. ${resultRows.length} rows exported.`;

    } catch (error) {

        console.error(error);

        status.textContent =
            "Error: " + error.message;

        alert(
            "File yang dimasukan tidak sesuai"
        );
        console.log(error.message)
    }


    button.textContent =
        "Process";


    updateGomButton();

}


/* =========================
   CSV PARSER
========================= */

function parseCsvAsText(csvText) {

    const rows = [];

    let row = [];

    let value = "";

    let insideQuotes = false;


    for (
        let i = 0;
        i < csvText.length;
        i++
    ) {

        const char =
            csvText[i];


        const next =
            csvText[i + 1];


        /*
         * Escaped quote:
         *
         * ""
         */

        if (
            char === '"' &&
            insideQuotes &&
            next === '"'
        ) {

            value += '"';

            i++;

            continue;

        }


        /*
         * Quote
         */

        if (char === '"') {

            insideQuotes =
                !insideQuotes;

            continue;

        }


        /*
         * Comma
         */

        if (
            char === "," &&
            !insideQuotes
        ) {

            row.push(value);

            value = "";

            continue;

        }


        /*
         * New line
         */

        if (
            (char === "\n" ||
             char === "\r") &&
            !insideQuotes
        ) {

            if (
                char === "\r" &&
                next === "\n"
            ) {

                i++;

            }


            row.push(value);

            value = "";


            if (
                row.length > 1 ||
                row[0] !== ""
            ) {

                rows.push(row);

            }


            row = [];

            continue;

        }


        value += char;

    }


    /*
     * Last row
     */

    if (
        value !== "" ||
        row.length > 0
    ) {

        row.push(value);

        rows.push(row);

    }


    if (rows.length === 0) {
        return [];
    }


    const headers =
        rows[0].map(
            header =>
                header
                    .replace(/^\uFEFF/, "")
                    .trim()
        );


    return rows
        .slice(1)
        .filter(
            row =>
                row.some(
                    value =>
                        value !== ""
                )
        )
        .map(row => {

            const object = {};

            headers.forEach(
                (header, index) => {

                    /*
                     * String only.
                     *
                     * Do NOT Number()
                     */

                    object[header] =
                        String(
                            row[index] ?? ""
                        );

                }
            );

            return object;

        });

}


/* =========================
   HEADER VALIDATION
========================= */

function validateGomHeaders(
    usernameRows,
    orderRows,
    couponRows
) {

    const usernameHeaders = [
        "USER_ID",
        "MOBILE_NUMBER"
    ];


    const orderHeaders = [
        "user_id",
        "oms_order_id",
        "ORDER_NUMBER",
        "creation_date",
        "platform_order_creation_date",
        "sku_code",
        "SKU_DISCOUNT",
        "PAYMENT_AMOUNT",
        "TOTAL_AMOUNT",
        "DISCOUNT_AMOUNT",
        "coupon_id"
    ];


    const couponHeaders = [
        "user_id",
        "oms_order_id",
        "ORDER_NUMBER",
        "creation_date",
        "platform_order_creation_date",
        "promotion_id",
        "promotion_code",
        "promotion_amount"
    ];


    validateHeaders(
        usernameRows,
        usernameHeaders,
        "Username"
    );


    validateHeaders(
        orderRows,
        orderHeaders,
        "Order"
    );


    validateHeaders(
        couponRows,
        couponHeaders,
        "Coupon"
    );

}


function validateHeaders(
    rows,
    requiredHeaders,
    fileName
) {

    if (!rows.length) {

        throw new Error(
            `${fileName} CSV is empty.`
        );

    }


    const headers =
        Object.keys(rows[0]);


    const missing =
        requiredHeaders.filter(
            header =>
                !headers.includes(header)
        );


    if (missing.length > 0) {
        console.log(missing.join(", "))
        throw new Error(
            `${fileName} CSV is missing header(s)`
        );

    }

}


/* =========================
   MERGE DATA
========================= */

function mergeGomData(
    usernameRows,
    orderRows,
    couponRows
) {

    /*
     * USERNAME
     *
     * USER_ID -> MOBILE_NUMBER
     */

    const usernameMap =
        new Map();


    usernameRows.forEach(row => {

        const userId =
            String(
                row.USER_ID ?? ""
            ).trim();


        if (!userId) {
            return;
        }


        usernameMap.set(
            userId,
            String(
                row.MOBILE_NUMBER ?? ""
            )
        );

    });


    /*
     * COUPON
     *
     * user_id -> promotion_amount
     */

    const couponMap =
        new Map();


    couponRows.forEach(row => {

        const userId =
            String(
                row.user_id ?? ""
            ).trim();


        if (!userId) {
            return;
        }


        /*
         * If multiple coupon rows have
         * the same user_id, keep the
         * first one.
         */

        if (!couponMap.has(userId)) {

            couponMap.set(
                userId,
                String(
                    row.promotion_amount ?? ""
                )
            );

        }

    });


    /*
     * RESULT
     */

    const result = [];


    orderRows.forEach(row => {

        const originalUserId =
            String(
                row.user_id ?? ""
            ).trim();


        /*
         * USERNAME MATCH
         */

        const mobileNumber =
            usernameMap.get(
                originalUserId
            );


        /*
         * COUPON MATCH
         */

        const promotionAmount =
            couponMap.get(
                originalUserId
            );


        /*
         * Only process rows
         * where the user exists
         * in username.
         */

        if (mobileNumber === undefined) {

            return;

        }


        /*
         * Required output
         */

        result.push({

            user_id:
                String(
                    mobileNumber
                ),

            oms_order_id:
                String(
                    row.oms_order_id ?? ""
                ),

            ORDER_NUMBER:
                String(
                    row.ORDER_NUMBER ?? ""
                ),

            creation_date:
                String(
                    row.creation_date ?? ""
                ),

            platform_order_creation_date:
                String(
                    row.platform_order_creation_date ?? ""
                ),

            sku_code:
                String(
                    row.sku_code ?? ""
                ),

            SKU_DISCOUNT:
                String(
                    row.SKU_DISCOUNT ?? ""
                ),

            PAYMENT_AMOUNT:
                String(
                    row.PAYMENT_AMOUNT ?? ""
                ),

            TOTAL_AMOUNT:
                String(
                    row.TOTAL_AMOUNT ?? ""
                ),

            DISCOUNT_AMOUNT:
                String(
                    row.DISCOUNT_AMOUNT ?? ""
                ),

            coupon_id_2:
                String(
                    promotionAmount ?? ""
                )

        });

    });


    return result;

}


/* =========================
   GENERATE XLSX
========================= */

function generateGomExcel(
    rows,
    ticketNumber
) {

    const headers = [

        "user_id",

        "oms_order_id",

        "ORDER_NUMBER",

        "creation_date",

        "platform_order_creation_date",

        "sku_code",

        "SKU_DISCOUNT",

        "PAYMENT_AMOUNT",

        "TOTAL_AMOUNT",

        "DISCOUNT_AMOUNT",

        "coupon_id"

    ];


    /*
     * Convert rows to arrays.
     *
     * This allows duplicate
     * column headers.
     */

    const data = [
        headers
    ];


    rows.forEach(row => {

        data.push([

            String(
                row.user_id
            ),

            String(
                row.oms_order_id
            ),

            String(
                row.ORDER_NUMBER
            ),

            String(
                row.creation_date
            ),

            String(
                row.platform_order_creation_date
            ),

            String(
                row.sku_code
            ),

            String(
                row.SKU_DISCOUNT
            ),

            String(
                row.PAYMENT_AMOUNT
            ),

            String(
                row.TOTAL_AMOUNT
            ),

            String(
                row.DISCOUNT_AMOUNT
            ),

            String(
                row.coupon_id_2
            )

        ]);

    });


    /*
     * Create worksheet
     */

    const worksheet =
        XLSX.utils.aoa_to_sheet(
            data
        );


    /*
     * Force all result cells
     * to TEXT.
     */

    for (
        let rowIndex = 0;
        rowIndex < data.length;
        rowIndex++
    ) {

        for (
            let columnIndex = 0;
            columnIndex < headers.length;
            columnIndex++
        ) {

            const cell =
                worksheet[
                    XLSX.utils.encode_cell({
                        r: rowIndex,
                        c: columnIndex
                    })
                ];


            if (cell) {

                cell.t = "s";

                cell.v =
                    String(
                        cell.v ?? ""
                    );

            }

        }

    }


    /*
     * Column widths
     */

    worksheet["!cols"] = [
        { wch: 20 },
        { wch: 20 },
        { wch: 20 },
        { wch: 22 },
        { wch: 30 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 }
    ];


    /*
     * Create workbook
     */

    const workbook =
        XLSX.utils.book_new();


    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Staff Promotion"
    );


    /*
     * Filename
     */

    const filename =
        `GOM-${ticketNumber}-Staff-Promotion.xlsx`;


    /*
     * Download
     */

    XLSX.writeFile(
        workbook,
        filename
    );

}


/* =========================
   CLEAR
========================= */

function clearGomPromotion() {

    document.getElementById(
        "gomUsernameFile"
    ).value = "";


    document.getElementById(
        "gomOrderFile"
    ).value = "";


    document.getElementById(
        "gomCouponFile"
    ).value = "";


    document.getElementById(
        "gomTicketNumber"
    ).value = "";


    document.getElementById(
        "gomUsernameInfo"
    ).textContent =
        "No file selected";


    document.getElementById(
        "gomOrderInfo"
    ).textContent =
        "No file selected";


    document.getElementById(
        "gomCouponInfo"
    ).textContent =
        "No file selected";


    document.getElementById(
        "gomStatus"
    ).textContent =
        "";


    gomUsernameFile = null;
    gomOrderFile = null;
    gomCouponFile = null;


    updateGomButton();

}