
const EVENTS = [
    "Prompt Pixel - Two Brains,One Vision",
    "Darkbyte - Beyond The Truth",
    "adVenture - Create The Craze",
    "Chaos Theory - Expect The Unexpected"
];

const LIMIT = 12;
const STORAGE_KEY = "xplore_registrations";

const form = document.getElementById("registrationForm");
const eventSelect = document.getElementById("event");
const eventList = document.getElementById("eventList");
const message = document.getElementById("message");
const registerBtn = document.getElementById("registerBtn");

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

function countParticipants(eventName) {
    return getParticipants().filter(
        p => p.event === eventName
    ).length;
}

function displayEvents() {
    eventList.innerHTML = "";

    EVENTS.forEach(eventName => {
        const count = countParticipants(eventName);
        const available = LIMIT - count;

        const box = document.createElement("div");
        box.className = "event-box";

        const title = document.createElement("h3");
        title.textContent = eventName;

        const registered = document.createElement("p");
        registered.textContent = `Registered: ${count}/${LIMIT}`;

        const slots = document.createElement("p");
        slots.textContent = available > 0
            ? `Available Slots: ${available}`
            : "EVENT FULL";

        if (available === 0) slots.className = "full";

        box.append(title, registered, slots);
        eventList.appendChild(box);
    });

    updateDropdown();
}

function updateDropdown() {
    Array.from(eventSelect.options).forEach(option => {
        if (!option.value) return;

        const full = countParticipants(option.value) >= LIMIT;

        option.disabled = full;
        option.textContent = full
            ? option.value + " (FULL)"
            : option.value;
    });

    if (eventSelect.value &&
        countParticipants(eventSelect.value) >= LIMIT) {
        eventSelect.value = "";
    }

    registerBtn.disabled = EVENTS.every(
        eventName => countParticipants(eventName) >= LIMIT
    );
}

function showMessage(text, type) {
    message.textContent = text;
    message.className = "message " + type;
}

form.addEventListener("submit", function(e) {
    e.preventDefault();

    const eventName = eventSelect.value;
    const roll = document.getElementById("roll").value.trim();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (!EVENTS.includes(eventName)) {
        showMessage("Select a valid event.", "error");
        return;
    }

    if (!roll || !name || !email || !phone) {
        showMessage("Please fill all fields.", "error");
        return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        showMessage("Enter a valid 10-digit phone number.", "error");
        return;
    }

    const participants = getParticipants();

    const count = participants.filter(
        p => p.event === eventName
    ).length;

    if (count >= LIMIT) {
        showMessage("Sorry! This event is full.", "error");
        displayEvents();
        return;
    }

    const duplicate = participants.some(
        p => p.event === eventName &&
             p.roll.toLowerCase() === roll.toLowerCase()
    );

    if (duplicate) {
        showMessage("Roll Number already registered for this event.", "error");
        return;
    }

    participants.push({
        id: (crypto.randomUUID ? crypto.randomUUID() :
            Date.now() + "-" + Math.random()),
        event: eventName,
        roll,
        name,
        email,
        phone,
        registeredAt: new Date().toISOString()
    });

    try {
        saveParticipants(participants);
    } catch {
        showMessage("Unable to save registration.", "error");
        return;
    }

    form.reset();
    displayEvents();

    showMessage(
        "Registration successful for " + eventName + "!",
        "success"
    );
});

displayEvents();
