
// ==========================================
// SUPPORTDESK - CUSTOMER SUPPORT SYSTEM
// ==========================================

// 1. STORAGE

const STORAGE_KEY = "supportDeskTickets";


let tickets = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

tickets = tickets.map(ticket => ({
    ...ticket,
    customer: ticket.customer || ticket.customerName || "",
    email: ticket.email || ticket.customerEmail || ""
}));

function saveTickets() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

// 2. MODALS

const ticketModal = new bootstrap.Modal(
    document.getElementById("ticketModal")
);

const viewModal = new bootstrap.Modal(
    document.getElementById("viewModal")
);

// ==========================================
// ANALYTICS CHART VARIABLES
// ==========================================

let statusChart = null;
let priorityChart = null;


// 3. DOM ELEMENTS

const ticketForm = document.getElementById("ticketForm");
const ticketTableBody = document.getElementById("ticketTableBody");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
let editingTicketId = null;

// 4. OPEN CREATE TICKET MODAL

document.getElementById("addTicketBtn").addEventListener("click", () => {

    editingTicketId = null;

    ticketForm.reset();

    document.getElementById("ticketModalTitle").textContent =
        "Create New Ticket";

    document.getElementById("submitTicketBtn").textContent =
        "Create Ticket";

    ticketModal.show();
});

// 5. CREATE NEW TICKET

ticketForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const ticketData = {
        customer: document.getElementById("customerName").value.trim(),
        email: document.getElementById("customerEmail").value.trim(),
        subject: document.getElementById("ticketSubject").value.trim(),
        category: document.getElementById("category").value,
        priority: document.getElementById("priority").value,
        description: document.getElementById("description").value.trim()
    };

    if (
        !ticketData.customer ||
        !ticketData.email ||
        !ticketData.subject ||
        !ticketData.category ||
        !ticketData.description
    ) {
        alert("Please complete all required fields.");
        return;
    }

    if (editingTicketId) {

        const index = tickets.findIndex(
            ticket => ticket.id === editingTicketId
        );

        if (index === -1) return;

        tickets[index] = {
            ...tickets[index],
            ...ticketData
        };

        alert("Ticket updated successfully!");

    } else {

    const newTicket = {
        id: `TKT-${Date.now()}`,
        customer: ticketData.customer,
        email: ticketData.email,
        subject: ticketData.subject,
        category: ticketData.category,
        priority: ticketData.priority,
        description: ticketData.description,
        status: "Open",
        date: new Date().toLocaleDateString()
    };

    tickets.push(newTicket);

    alert("Ticket created successfully!");
}

    saveTickets();
    renderTickets();

    ticketForm.reset();
    editingTicketId = null;

    ticketModal.hide();
});

// 6. DISPLAY TICKETS

function renderTickets() {

    const search = searchInput.value.toLowerCase();

    const selectedStatus = statusFilter.value;

    const selectedPriority = priorityFilter.value;

    const filteredTickets = tickets.filter(ticket => {

        const matchesSearch =
            ticket.id.toLowerCase().includes(search) ||
            ticket.customer.toLowerCase().includes(search) ||
            ticket.email.toLowerCase().includes(search) ||
            ticket.subject.toLowerCase().includes(search);

        const matchesStatus =
            selectedStatus === "All" ||
            ticket.status === selectedStatus;

        const matchesPriority =
            selectedPriority === "All" ||
            ticket.priority === selectedPriority;

        return matchesSearch && matchesStatus && matchesPriority;
    });

    ticketTableBody.innerHTML = "";

    emptyState.style.display =
        filteredTickets.length === 0 ? "block" : "none";

    filteredTickets.forEach(ticket => {

        const row = document.createElement("tr");

        const statusClass = ticket.status.replaceAll(" ", "-");

        row.innerHTML = `
            <td>
                <span class="ticket-id">${escapeHTML(ticket.id)}</span>
            </td>

            <td>
                <span class="customer-name">
                    ${escapeHTML(ticket.customer)}
                </span>

                <span class="customer-email">
                    ${escapeHTML(ticket.email)}
                </span>
            </td>

            <td>${escapeHTML(ticket.subject)}</td>

            <td>${escapeHTML(ticket.category)}</td>

            <td>
                <span class="priority-badge priority-${ticket.priority}">
                    ${ticket.priority}
                </span>
            </td>

            <td>
                <span class="status-badge status-${statusClass}">
                    ${ticket.status}
                </span>
            </td>

            <td>
            <button class="action-btn"
                title="Edit ticket"
                data-action="edit"
                data-id="${ticket.id}">
                <i class="bi bi-pencil-square"></i>
            </button>
                <button class="action-btn"
                    title="View ticket"
                    data-action="view"
                    data-id="${ticket.id}">
                    <i class="bi bi-eye"></i>
                </button>

                <button class="action-btn"
                    title="Update status"
                    data-action="status"
                    data-id="${ticket.id}">
                    <i class="bi bi-arrow-repeat"></i>
                </button>

                <button class="action-btn"
                    title="Delete ticket"
                    data-action="delete"
                    data-id="${ticket.id}">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        `;

        ticketTableBody.appendChild(row);
    });

    updateStatistics();
}



// 7. UPDATE DASHBOARD STATISTICS


// ==========================================
// UPDATE DASHBOARD STATISTICS
// ==========================================

function updateStatistics() {

    const total = tickets.length;

    const open = tickets.filter(
        t => t.status === "Open"
    ).length;

    const inProgress = tickets.filter(
        t => t.status === "In Progress"
    ).length;

    const resolved = tickets.filter(
        t => t.status === "Resolved"
    ).length;

    const highPriority = tickets.filter(
        t => t.priority === "High"
    ).length;

    const resolutionRate = total === 0
        ? 0
        : Math.round((resolved / total) * 100);

    document.getElementById("totalTickets").textContent = total;

    document.getElementById("openTickets").textContent = open;

    document.getElementById("progressTickets").textContent = inProgress;

    document.getElementById("resolvedTickets").textContent = resolved;

    document.getElementById("resolutionRate").textContent =
        resolutionRate + "%";

    document.getElementById("highPriorityCount").textContent =
        highPriority;

    renderCharts();
}


// ==========================================
// RENDER ANALYTICS CHARTS
// ==========================================

function renderCharts() {

    if (typeof Chart === "undefined") {
        console.error("Chart.js is not loaded.");
        return;
    }

    // Count ticket statuses

    const statusCounts = [
        tickets.filter(t => t.status === "Open").length,
        tickets.filter(t => t.status === "In Progress").length,
        tickets.filter(t => t.status === "Resolved").length
    ];

    // Count ticket priorities

    const priorityCounts = [
        tickets.filter(t => t.priority === "Low").length,
        tickets.filter(t => t.priority === "Medium").length,
        tickets.filter(t => t.priority === "High").length
    ];


    // STATUS DOUGHNUT CHART

    if (!statusChart) {

        const statusCanvas = document.getElementById("statusChart");

        statusChart = new Chart(statusCanvas, {

            type: "doughnut",

            data: {
                labels: ["Open", "In Progress", "Resolved"],

                datasets: [{
                    data: statusCounts,

                    backgroundColor: [
                        "#f2a94a",
                        "#5799dc",
                        "#39ae7c"
                    ],

                    borderWidth: 0,

                    hoverOffset: 7
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                cutout: "70%",

                plugins: {
                    legend: {
                        position: "bottom",

                        labels: {
                            usePointStyle: true,
                            padding: 20,
                            font: {
                                family: "Inter",
                                size: 11
                            }
                        }
                    }
                }
            }
        });

    } else {

        statusChart.data.datasets[0].data = statusCounts;

        statusChart.update();
    }


    // PRIORITY BAR CHART

    if (!priorityChart) {

        const priorityCanvas = document.getElementById("priorityChart");

        priorityChart = new Chart(priorityCanvas, {

            type: "bar",

            data: {
                labels: ["Low", "Medium", "High"],

                datasets: [{
                    label: "Number of Tickets",

                    data: priorityCounts,

                    backgroundColor: [
                        "#5799dc",
                        "#f2a94a",
                        "#e66b6b"
                    ],

                    borderRadius: 7,

                    maxBarThickness: 55
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    }
                },

                scales: {

                    y: {
                        beginAtZero: true,

                        ticks: {
                            precision: 0
                        },

                        grid: {
                            color: "#f0f0f5"
                        }
                    },

                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });

    } else {

        priorityChart.data.datasets[0].data = priorityCounts;

        priorityChart.update();
    }
}

// 8. SEARCH AND FILTER

searchInput.addEventListener("input", renderTickets);

statusFilter.addEventListener("change", renderTickets);

priorityFilter.addEventListener("change", renderTickets);
  




// 9. ESCAPE USER INPUT

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// 10. VIEW TICKET DETAILS

function viewTicket(id) {

    const ticket = tickets.find(t => t.id === id);

    if (!ticket) return;

    document.getElementById("ticketDetails").innerHTML = `

        <div class="mb-3">
            <small class="text-muted">Ticket ID</small>
            <h6>${escapeHTML(ticket.id)}</h6>
        </div>

        <div class="mb-3">
            <small class="text-muted">Customer</small>
            <h6>${escapeHTML(ticket.customer)}</h6>
            <small>${escapeHTML(ticket.email)}</small>
        </div>

        <div class="mb-3">
            <small class="text-muted">Subject</small>
            <h6>${escapeHTML(ticket.subject)}</h6>
        </div>

        <div class="mb-3">
            <small class="text-muted">Category</small>
            <p>${escapeHTML(ticket.category)}</p>
        </div>

        <div class="mb-3">
            <small class="text-muted">Priority</small>
            <p>${escapeHTML(ticket.priority)}</p>
        </div>

        <div class="mb-3">
            <small class="text-muted">Status</small>
            <p>${escapeHTML(ticket.status)}</p>
        </div>

        <div class="mb-3">
            <small class="text-muted">Description</small>
            <p>${escapeHTML(ticket.description)}</p>
        </div>

        <div>
            <small class="text-muted">Created Date</small>
            <p>${escapeHTML(ticket.date)}</p>
        </div>
    `;

    viewModal.show();
}

function editTicket(id) {

    const ticket = tickets.find(t => t.id === id);

    if (!ticket) return;

    editingTicketId = id;

    document.getElementById("customerName").value =
        ticket.customer;

    document.getElementById("customerEmail").value =
        ticket.email;

    document.getElementById("ticketSubject").value =
        ticket.subject;

    document.getElementById("category").value =
        ticket.category;

    document.getElementById("priority").value =
        ticket.priority;

    document.getElementById("description").value =
        ticket.description;

    document.getElementById("ticketModalTitle").textContent =
        "Edit Ticket";

    document.getElementById("submitTicketBtn").textContent =
        "Save Changes";

    ticketModal.show();
}


// 11. UPDATE TICKET STATUS

function updateStatus(id) {

    const ticket = tickets.find(t => t.id === id);

    if (!ticket) return;

    const statuses = [
        "Open",
        "In Progress",
        "Resolved"
    ];

    const currentIndex = statuses.indexOf(ticket.status);

    ticket.status = statuses[
        (currentIndex + 1) % statuses.length
    ];

    saveTickets();

    renderTickets();
}

// 12. DELETE TICKET

function deleteTicket(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this ticket?"
    );

    if (!confirmed) return;

    tickets = tickets.filter(t => t.id !== id);

    saveTickets();

    renderTickets();
}

// 13. HANDLE TABLE ACTIONS

ticketTableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;

    const id = button.dataset.id;

    if (action === "view") {
        viewTicket(id);
    }

    if (action === "status") {
        updateStatus(id);
    }

    if (action === "delete") {
        deleteTicket(id);
    }
    if (action === "edit") {
    editTicket(id);
    }
});

// 14. INITIALIZE APPLICATION

renderTickets();
