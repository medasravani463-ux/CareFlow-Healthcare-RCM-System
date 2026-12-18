
let patients = JSON.parse(localStorage.getItem("careflowPatients")) || [];
let bills = JSON.parse(localStorage.getItem("careflowBills")) || [];

function saveData() {
    localStorage.setItem("careflowPatients", JSON.stringify(patients));
    localStorage.setItem("careflowBills", JSON.stringify(bills));
}

function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionId).classList.remove("hidden");
    updateDashboard();
    displayPatients();
    displayInsurance();
    displayBills();
}

document.getElementById("patientForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("patientName").value.trim();
    const id = document.getElementById("patientId").value.trim();
    const phone = document.getElementById("patientPhone").value.trim();

    if (patients.some(patient => patient.id.toLowerCase() === id.toLowerCase())) {
        alert("This Patient ID already exists.");
        return;
    }

    patients.push({
        name: name,
        id: id,
        phone: phone,
        insurance: "Pending"
    });

    saveData();
    this.reset();
    displayPatients();
    displayInsurance();
    updateDashboard();

    alert("Patient added successfully!");
});

function displayPatients() {
    const container = document.getElementById("patientList");

    if (patients.length === 0) {
        container.innerHTML = "<p>No patients registered yet.</p>";
        return;
    }

    container.innerHTML = patients.map(patient => `
        <div class="record">
            <div>
                <strong>${escapeHTML(patient.name)}</strong><br>
                Patient ID: ${escapeHTML(patient.id)}<br>
                Phone: ${escapeHTML(patient.phone || "Not provided")}
            </div>
        </div>
    `).join("");
}

function displayInsurance() {
    const container = document.getElementById("insuranceList");

    if (patients.length === 0) {
        container.innerHTML = "<p>Add a patient first.</p>";
        return;
    }

    container.innerHTML = patients.map(patient => `
        <div class="record">
            <div>
                <strong>${escapeHTML(patient.name)}</strong><br>
                Patient ID: ${escapeHTML(patient.id)}<br>
                Status: <span class="status">${escapeHTML(patient.insurance)}</span>
            </div>
            <button onclick="updateInsurance('${encodeURIComponent(patient.id)}')">
                Mark Verified
            </button>
        </div>
    `).join("");
}

function updateInsurance(encodedId) {
    const id = decodeURIComponent(encodedId);
    const patient = patients.find(item => item.id === id);

    if (patient) {
        patient.insurance = "Verified";
        saveData();
        displayInsurance();
        updateDashboard();
    }
}

document.getElementById("billingForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const patientId = document.getElementById("billPatientId").value.trim();
    const billAmount = Number(document.getElementById("billAmount").value);
    const paidAmount = Number(document.getElementById("paidAmount").value);

    const patient = patients.find(item =>
        item.id.toLowerCase() === patientId.toLowerCase()
    );

    if (!patient) {
        alert("Patient ID not found. Register the patient first.");
        return;
    }

    if (!Number.isFinite(billAmount) || !Number.isFinite(paidAmount) ||
        billAmount <= 0 || paidAmount < 0 || paidAmount > billAmount) {
        alert("Enter valid amounts. Payment cannot exceed the bill amount.");
        return;
    }

    bills.push({
        patientId: patient.id,
        billAmount: billAmount,
        paidAmount: paidAmount,
        balance: billAmount - paidAmount
    });

    saveData();
    this.reset();
    displayBills();
    updateDashboard();

    alert("Payment saved successfully!");
});

function displayBills() {
    const container = document.getElementById("billingList");

    if (bills.length === 0) {
        container.innerHTML = "<p>No billing records yet.</p>";
        return;
    }

    container.innerHTML = bills.map(bill => `
        <div class="record">
            <div>
                <strong>Patient ID: ${escapeHTML(bill.patientId)}</strong><br>
                Bill: ₹${bill.billAmount.toFixed(2)}<br>
                Paid: ₹${bill.paidAmount.toFixed(2)}<br>
                Balance: ₹${bill.balance.toFixed(2)}<br>
                Status: <span class="status">
                    ${bill.balance === 0 ? "Paid" : "Pending"}
                </span>
            </div>
        </div>
    `).join("");
}

function updateDashboard() {
    document.getElementById("patientCount").textContent = patients.length;

    const pending = patients.filter(
        patient => patient.insurance === "Pending"
    ).length;

    document.getElementById("pendingCount").textContent = pending;

    const totalPayments = bills.reduce(
        (total, bill) => total + bill.paidAmount, 0
    );

    document.getElementById("paymentTotal").textContent =
        "₹" + totalPayments.toFixed(2);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

saveData();
showSection("dashboard");
