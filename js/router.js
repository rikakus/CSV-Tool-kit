const pages = {

dashboard: {

    title: "Dashboard",

    render: () => `

        <!-- =========================
             WELCOME
        ========================== -->

        <div class="dashboard-header">

            <h2>
                Hand Utility Tool
            </h2>

            <p>
                A collection of simple tools for
                processing and analyzing CSV files.
            </p>

        </div>


        <!-- =========================
             DISCLAIMER
        ========================== -->

        <div class="disclaimer">

            <div class="disclaimer-title">
                Data Privacy
            </div>

            <div class="disclaimer-content">

                <p>
                    Files uploaded to this tool are
                    processed locally in your browser.
                    The uploaded data is not uploaded
                    to or stored on a server by this
                    application.
                </p>

                <p>
                    The tool only processes the file
                    according to the function and
                    parameters you provide.
                </p>

                <p class="disclaimer-note">
                    Please still avoid uploading
                    sensitive or confidential data
                    unless you are authorized to do so.
                </p>

            </div>

        </div>


        <!-- =========================
             TOOLS
        ========================== -->

        <div class="tools-section">

            <div class="section-header">

                <h2>
                    Available Tools
                </h2>

                <p>
                    Select a tool to see what it does
                    and how to use it.
                </p>

            </div>


            <div class="tools-grid">


                <!-- Extract Value -->

                <button
                    class="tool-card"
                    data-tool="extract"
                >

                    <div class="tool-icon">
                        ↗
                    </div>

                    <div class="tool-info">

                        <h3>
                            Extract Value
                        </h3>

                        <p>
                            Extract specific values
                            from CSV data using a
                            custom key.
                        </p>

                    </div>

                </button>


                <!-- Filter CSV -->

                <button
                    class="tool-card"
                    data-tool="filter"
                >

                    <div class="tool-icon">
                        ≡
                    </div>

                    <div class="tool-info">

                        <h3>
                            Filter CSV
                        </h3>

                        <p>
                            Filter CSV records based
                            on specific conditions.
                        </p>

                    </div>

                </button>


                <!-- Next -->

                <button
                    class="tool-card"
                    data-tool="next"
                >

                    <div class="tool-icon">
                        +
                    </div>

                    <div class="tool-info">

                        <h3>
                            Next
                        </h3>

                        <p>
                            Next Tools
                        </p>

                    </div>

                </button>
                <!-- Request -->

                <button
                    class="tool-card"
                    data-tool="request"
                >

                    <div class="tool-icon">
                        +
                    </div>

                    <a href="#" data-page="request" class="tool-info menu-item">

                        <h3>
                            Request
                        </h3>

                        <p>
                            Request New Tool
                        </p>

                    </a>

                </button>
            </div>

        </div>


        <!-- =========================
             TOOL DESCRIPTION
        ========================== -->

        <div
            id="toolDescription"
            class="tool-description"
            style="display: none;"
        >

            <div class="card">

                <div class="description-header">

                    <div>

                        <h2 id="descriptionTitle">
                            Tool
                        </h2>

                        <p
                            id="descriptionText"
                            class="description"
                        ></p>

                    </div>

                    <button
                        id="closeDescription"
                        class="button-secondary"
                    >
                        Close
                    </button>

                </div>


                <div class="usage-section">

                    <h3>
                        How to use
                    </h3>

                    <ol
                        id="descriptionSteps"
                    ></ol>

                </div>

            </div>

        </div>

    `,

    init: () => {

        initDashboard();

    }

},


    extract: {
        title: "Extract Value",

        render: () =>
            renderExtractValue(),

        init: () =>
            initExtractValue()
    },


    filter: {
        title: "Filter CSV",

        render: () => `
<div class="card construction-card">

    <div class="construction-icon">
        🔧
    </div>

    <h2>
        Filter CSV
    </h2>

    <div class="construction-badge">
        UNDER CONSTRUCTION
    </div>

    <p class="construction-description">
        This tool is currently under development.
        The feature will be available in a future update.
    </p>

    <div class="construction-progress">

        <div class="progress-label">
            <span>Development</span>
            <span>In Progress</span>
        </div>

        <div class="progress-bar">
            <div class="progress-value"></div>
        </div>

    </div>

    <p class="construction-note">
        You can use the available tools while this
        function is being developed.
    </p>

</div>
        `,

        init: null
    },


    next: {
        title: "Next",

        render: () => `
<div class="card construction-card">

    <div class="construction-icon">
        🔧
    </div>

    <h2>
        NEXT
    </h2>

    <div class="construction-badge">
        UNDER CONSTRUCTION
    </div>

    <p class="construction-description">
        This tool is currently under development.
        The feature will be available in a future update.
    </p>

    <div class="construction-progress">

        <div class="progress-label">
            <span>Development</span>
            <span>In Progress</span>
        </div>

        <div class="progress-bar">
            <div class="progress-value"></div>
        </div>

    </div>

    <p class="construction-note">
        You can use the available tools while this
        function is being developed.
    </p>

</div>
        `,

        init: null
    },


request: {

    title: "Request New Tool",

    render: () => `

        <div class="card request-card">

            <h2>
                Request New Tool
            </h2>

            <p class="description">
                Have an idea for a new tool?
                Submit your request and describe
                what you need.
            </p>


            <!-- Contact -->

            <div class="form-group">

                <label for="requestContact">
                    Name / Contact
                </label>

                <input
                    type="text"
                    id="requestContact"
                    placeholder="Your name or contact"
                    autocomplete="off"
                >

            </div>


            <!-- Tool Name -->

            <div class="form-group">

                <label for="requestToolName">
                    Tool Name
                </label>

                <input
                    type="text"
                    id="requestToolName"
                    placeholder="Example: CSV Compare"
                    autocomplete="off"
                >

            </div>


            <!-- Tool Description -->

            <div class="form-group">

                <label for="requestDescription">
                    What tool do you need?
                </label>

                <textarea
                    id="requestDescription"
                    class="request-textarea"
                    placeholder="Describe what you want the tool to do..."
                ></textarea>

            </div>


            <!-- Expected Result -->

            <div class="form-group">

                <label for="requestExpectedResult">
                    How should the result look?
                </label>

                <textarea
                    id="requestExpectedResult"
                    class="request-textarea"
                    placeholder="Describe the expected input, process, and result..."
                ></textarea>

            </div>


            <!-- Submit -->

            <div class="actions">

                <button
                    id="submitToolRequest"
                >
                    Submit Request
                </button>

                <button
                    id="clearToolRequest"
                    class="button-secondary"
                >
                    Clear
                </button>

            </div>

        </div>

    `,

    init: () => {

        initToolRequest();

    }

},
gomPromotion: {

    title: "Staff Promotion",

    render: () =>
        renderGomPromotion(),

    init: () =>
        initGomPromotion()

},
retrigger: {

    title: "Retrigger",

    render: () =>
        renderRetrigger(),

    init: () =>
        initRetrigger()

},
};
function initDashboard() {

    const descriptions = {

        extract: {

            title: "Extract Value",

            description:
                "Extract a specific value from CSV log data using a custom key. Duplicate values are automatically removed.",

            steps: [
                "Upload a CSV file.",
                "Enter the key you want to search for. For example: ecOrderCode.",
                "Click Process CSV.",
                "The tool will search for the specified key and extract its value.",
                "Duplicate values will automatically be removed.",
                "The result can be copied or downloaded as a text file."
            ]

        },


        filter: {

            title: "Filter CSV",

            description:
                "Filter CSV records based on specific values or conditions.",

            steps: [
                "Upload a CSV file.",
                "Specify the column or condition you want to filter.",
                "Run the filter.",
                "Only matching records will be displayed."
            ]

        },


        next: {

            title: "Next",

            description:
                "The Next Function",

            steps: [
                "Next Function Step"
            ]

        }

    };


    const toolCards =
        document.querySelectorAll(
            ".tool-card"
        );


    const description =
        document.getElementById(
            "toolDescription"
        );


    const descriptionTitle =
        document.getElementById(
            "descriptionTitle"
        );


    const descriptionText =
        document.getElementById(
            "descriptionText"
        );


    const descriptionSteps =
        document.getElementById(
            "descriptionSteps"
        );


    const closeButton =
        document.getElementById(
            "closeDescription"
        );


    toolCards.forEach(card => {

        card.addEventListener(
            "click",
            function () {

                const tool =
                    this.dataset.tool;


                const data =
                    descriptions[tool];


                if (!data) {
                    return;
                }


                descriptionTitle.textContent =
                    data.title;


                descriptionText.textContent =
                    data.description;


                descriptionSteps.innerHTML =
                    data.steps
                        .map(
                            step =>
                                `<li>${step}</li>`
                        )
                        .join("");


                description.style.display =
                    "block";


                description.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            }
        );

    });


    closeButton.addEventListener(
        "click",
        function () {

            description.style.display =
                "none";

        }
    );

}

function initToolRequest() {

    const submitButton =
        document.getElementById(
            "submitToolRequest"
        );

    const clearButton =
        document.getElementById(
            "clearToolRequest"
        );


    submitButton.addEventListener(
        "click",
        function () {

            const contact =
                document
                    .getElementById(
                        "requestContact"
                    )
                    .value
                    .trim();


            const toolName =
                document
                    .getElementById(
                        "requestToolName"
                    )
                    .value
                    .trim();


            const description =
                document
                    .getElementById(
                        "requestDescription"
                    )
                    .value
                    .trim();


            const expectedResult =
                document
                    .getElementById(
                        "requestExpectedResult"
                    )
                    .value
                    .trim();


            const request = {

                contact,

                toolName,

                description,

                expectedResult,

                createdAt:
                    new Date().toISOString()

            };


            console.log(
                "=== NEW TOOL REQUEST ==="
            );

            console.log(request);


            alert(
                "Request submitted. Check the browser console."
            );

        }
    );


    clearButton.addEventListener(
        "click",
        function () {

            document
                .getElementById(
                    "requestContact"
                )
                .value = "";


            document
                .getElementById(
                    "requestToolName"
                )
                .value = "";


            document
                .getElementById(
                    "requestDescription"
                )
                .value = "";


            document
                .getElementById(
                    "requestExpectedResult"
                )
                .value = "";

        }
    );

}

function loadPage(pageName) {

    const page =
        pages[pageName];


    if (!page) {
        pageName = "dashboard";
    }


    const currentPage =
        pages[pageName];


    /*
     * Page title
     */

    document.getElementById(
        "pageTitle"
    ).textContent =
        currentPage.title;


    /*
     * Page content
     */

    document.getElementById(
        "pageContent"
    ).innerHTML =
        currentPage.render();


    /*
     * Active menu
     */

    document
        .querySelectorAll(
            ".menu-item"
        )
        .forEach(item => {

            item.classList.toggle(
                "active",
                item.dataset.page === pageName
            );

        });


    /*
     * Initialize page
     */

    if (currentPage.init) {
        currentPage.init();
    }

}


document.addEventListener(
    "click",
    function (event) {

        const menu =
            event.target.closest(
                "[data-page]"
            );


        if (!menu) {
            return;
        }


        event.preventDefault();


        const pageName =
            menu.dataset.page;


        loadPage(pageName);

    }
);


// Initial page

loadPage("dashboard");