
const STORAGE_KEY = "xplore_registrations";

const EVENTS = [
    "Prompt Pixel",
    "Darkbyte",
    "adVenture",
    "Chaos Theory"
];

const LIMIT = 12;

const table = document.getElementById("participantTable");
const search = document.getElementById("search");
const filter = document.getElementById("filterEvent");
const emptyMessage = document.getElementById("emptyMessage");

function getParticipants() {
    try {
        const data = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveParticipants(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Update dashboard statistics

function updateStatistics() {
    const participants = getParticipants();

    document.getElementById("totalCount").textContent =
        participants.length;

    document.getElementById("promptCount").textContent =
        count("Prompt Pixel") + "/" + LIMIT;

    document.getElementById("darkCount").textContent =
        count("Darkbyte") + "/" + LIMIT;

    document.getElementById("adventureCount").textContent =
        count("adVenture") + "/" + LIMIT;

    document.getElementById("chaosCount").textContent =
        count("Chaos Theory") + "/" + LIMIT;
}

function count(eventName) {
    return getParticipants().filter(
        p => p.event === eventName
    ).length;
}

// Display participants

function displayParticipants() {

    const participants = getParticipants();

    const searchText = search.value.trim().toLowerCase();
    const selectedEvent = filter.value;

    const filtered = participants.filter(p => {

        const matchesSearch =
            String(p.roll).toLowerCase().includes(searchText) ||
            String(p.name).toLowerCase().includes(searchText);

        const matchesEvent =
            selectedEvent === "All" ||
            p.event === selectedEvent;

        return matchesSearch && matchesEvent;
    });

    table.innerHTML = "";

    filtered.forEach((p, index) => {

        const row = document.createElement("tr");

        const values = [
            index + 1,
            p.event,
            p.roll,
            p.name,
            p.email,
            p.phone
        ];

        values.forEach(value => {
            const td = document.createElement("td");
            td.textContent = value ?? "";
            row.appendChild(td);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteParticipant(p.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });

    emptyMessage.style.display =
        filtered.length === 0 ? "block" : "none";

    updateStatistics();
}

// Delete participant

function deleteParticipant(id) {

    if (!confirm("Are you sure you want to delete this registration?")) {
        return;
    }

    const participants = getParticipants();

    const updated = participants.filter(
        p => p.id !== id
    );

    saveParticipants(updated);

    displayParticipants();
}

// CSV escaping

function csvCell(value) {
    let text = String(value ?? "");

    if (/^[\\s]*[=+@-]/.test(text)) {
        text = "'" + text;
    }

    return '"' + text.replace(/"/g, '""') + '"';
}

// Download CSV


function downloadCSV() {
    const participants = JSON.parse(
        localStorage.getItem("xplore_registrations") || "[]"
    );

    const headers = [
        "Event",
        "Roll No",
        "Name",
        "Email",
        "Phone No",
        "Registration Date"
    ];

    const escapeCSV = (value) => {
        return `"${String(value ?? "").replace(/"/g, '""')}"`;
    };

    const rows = participants.map(p => [
        p.event,
        p.roll,
        p.name,
        p.email,
        p.phone,
        p.registeredAt || ""
    ]);

    const csvContent = [
        headers.map(escapeCSV).join(","),
        ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\r\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Xplore_All_Participants.csv";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}


// Download all participants

document.getElementById("downloadAll")
.addEventListener("click", () => {

    downloadCSV(
        getParticipants(),
        "Xplore_All_Participants.csv"
    );

});

// Download selected event

document.getElementById("downloadFiltered")
.addEventListener("click", () => {

    const selectedEvent = filter.value;

    if (selectedEvent === "All") {
        downloadCSV(
            getParticipants(),
            "Xplore_All_Participants.csv"
        );
        return;
    }

    const participants = getParticipants().filter(
        p => p.event === selectedEvent
    );

    const filename =
        selectedEvent.replace(/[^a-z0-9]/gi, "_") +
        "_Participants.csv";

    downloadCSV(participants, filename);

});

// Search and filter

search.addEventListener("input", displayParticipants);
filter.addEventListener("change", displayParticipants);

// Refresh when storage changes in another tab

window.addEventListener("storage", event => {
    if (event.key === STORAGE_KEY) {
        displayParticipants();
    }
});

// Initial loading

displayParticipants();
