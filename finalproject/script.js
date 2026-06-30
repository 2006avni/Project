
/* =====================================================
   PERSONAL FINANCE DASHBOARD - COMPLETE SCRIPT
   Works across ALL pages (Multi-page system)
===================================================== */

/* ================= LOCAL STORAGE ================= */

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let monthlyBudget = Number(localStorage.getItem("budget")) || 0;

/* ================= SAVE FUNCTIONS ================= */

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function saveBudget() {
    localStorage.setItem("budget", monthlyBudget);
}

/* ================= VALIDATION ================= */

function isBlank(value) {
    return value === null || value === undefined || value.trim() === "";
}

/* ================= ADD TRANSACTION ================= */

const transactionForm = document.getElementById("transactionForm");

if (transactionForm) {

    transactionForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const type = document.getElementById("type");
        const amount = document.getElementById("amount");
        const category = document.getElementById("category");
        const date = document.getElementById("date");
        const description = document.getElementById("description");

        if (isBlank(type.value)) {
            alert("Select transaction type");
            return;
        }

        if (isBlank(amount.value) || Number(amount.value) <= 0) {
            alert("Enter valid amount");
            return;
        }

        if (isBlank(category.value)) {
            alert("Select category");
            return;
        }

        if (isBlank(date.value)) {
            alert("Select date");
            return;
        }

        let transaction = {
            id: Date.now(),
            type: type.value,
            amount: Number(amount.value),
            category: category.value,
            date: date.value,
            description: description.value
        };

        transactions.push(transaction);
        saveTransactions();

        alert("Transaction Added Successfully!");

        transactionForm.reset();

        window.location.href = "dashboard.html";
    });
}

/* ================= BUDGET ================= */

const budgetForm = document.getElementById("budgetForm");

if (budgetForm) {

    budgetForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const budgetAmount = document.getElementById("budgetAmount");

        if (isBlank(budgetAmount.value) || Number(budgetAmount.value) <= 0) {
            alert("Enter valid budget");
            return;
        }

        monthlyBudget = Number(budgetAmount.value);
        saveBudget();

        alert("Budget Saved Successfully!");

        window.location.href = "dashboard.html";
    });
}

/* ================= DASHBOARD ================= */

function updateDashboard() {

    const incomeEl = document.getElementById("totalIncome");
    const expenseEl = document.getElementById("totalExpense");
    const savingEl = document.getElementById("totalSaving");
    const budgetEl = document.getElementById("remainingBudget");

    if (!incomeEl || !expenseEl || !savingEl || !budgetEl) return;

    let income = 0;
    let expense = 0;

    transactions.forEach(t => {
        if (t.type === "Income") income += t.amount;
        else expense += t.amount;
    });

    let savings = income - expense;
    let remaining = monthlyBudget - expense;

    incomeEl.innerText = "₹" + income;
    expenseEl.innerText = "₹" + expense;
    savingEl.innerText = "₹" + savings;
    budgetEl.innerText = "₹" + remaining;
}

/* ================= HISTORY TABLE ================= */

function loadTable() {

    const table = document.getElementById("transactionTable");
    if (!table) return;

    table.innerHTML = "";

    if (transactions.length === 0) {
        table.innerHTML = `<tr><td colspan="7">No Transactions Found</td></tr>`;
        return;
    }

    transactions.forEach((t, index) => {

        let row = `
        <tr>
            <td>${index + 1}</td>
            <td>${t.type}</td>
            <td>${t.category}</td>
            <td>₹${t.amount}</td>
            <td>${t.date}</td>
            <td>${t.description}</td>
            <td>
                <button onclick="deleteTransaction(${index})">Delete</button>
            </td>
        </tr>
        `;

        table.innerHTML += row;
    });
}

/* ================= DELETE ================= */

function deleteTransaction(index) {

    if (confirm("Delete this transaction?")) {

        transactions.splice(index, 1);
        saveTransactions();

        loadTable();
        updateDashboard();
        updateReports();
        updateCharts();
    }
}

/* ================= SEARCH ================= */

const search = document.getElementById("search");

if (search) {

    search.addEventListener("keyup", function () {

        let value = this.value.toLowerCase();
        let rows = document.querySelectorAll("#transactionTable tr");

        rows.forEach(row => {
            row.style.display = row.innerText.toLowerCase().includes(value)
                ? ""
                : "none";
        });

    });
}

/* ================= REPORTS ================= */

function updateReports() {

    const incomeEl = document.getElementById("reportIncome");
    const expenseEl = document.getElementById("reportExpense");
    const savingEl = document.getElementById("reportSaving");
    const highestEl = document.getElementById("highestExpense");

    if (!incomeEl || !expenseEl || !savingEl || !highestEl) return;

    let income = 0;
    let expense = 0;

    let categoryMap = {};

    transactions.forEach(t => {

        if (t.type === "Income") income += t.amount;
        else {
            expense += t.amount;

            categoryMap[t.category] =
                (categoryMap[t.category] || 0) + t.amount;
        }

    });

    let highest = "None";
    let max = 0;

    for (let key in categoryMap) {
        if (categoryMap[key] > max) {
            max = categoryMap[key];
            highest = key;
        }
    }

    incomeEl.innerText = "₹" + income;
    expenseEl.innerText = "₹" + expense;
    savingEl.innerText = "₹" + (income - expense);
    highestEl.innerText = highest + " (₹" + max + ")";
}

/* ================= CHARTS ================= */

let pieChart, barChart, lineChart;

function updateCharts() {

    drawPie();
    drawBar();
    drawLine();
}

/* ---- PIE CHART ---- */

function drawPie() {

    const ctx = document.getElementById("pieChart");
    if (!ctx) return;

    let dataMap = {};

    transactions.forEach(t => {
        if (t.type === "Expense") {
            dataMap[t.category] =
                (dataMap[t.category] || 0) + t.amount;
        }
    });

    if (pieChart) pieChart.destroy();

    pieChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: Object.keys(dataMap),
            datasets: [{
                data: Object.values(dataMap)
            }]
        }
    });
}

/* ---- BAR CHART ---- */

function drawBar() {

    const ctx = document.getElementById("barChart");
    if (!ctx) return;

    let income = 0, expense = 0;

    transactions.forEach(t => {
        if (t.type === "Income") income += t.amount;
        else expense += t.amount;
    });

    if (barChart) barChart.destroy();

    barChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: ["Income", "Expense", "Savings"],
            datasets: [{
                data: [income, expense, income - expense]
            }]
        }
    });
}

/* ---- LINE CHART ---- */

function drawLine() {

    const ctx = document.getElementById("lineChart");
    if (!ctx) return;

    let months = Array(12).fill(0);

    transactions.forEach(t => {

        let m = new Date(t.date).getMonth();

        if (t.type === "Income") months[m] += t.amount;
        else months[m] -= t.amount;

    });

    if (lineChart) lineChart.destroy();

    lineChart = new Chart(ctx, {
        type: "line",
        data: {
            labels: [
                "Jan","Feb","Mar","Apr","May","Jun",
                "Jul","Aug","Sep","Oct","Nov","Dec"
            ],
            datasets: [{
                label: "Net Flow",
                data: months
            }]
        }
    });
}

/* ================= LOAD ALL ================= */

function init() {

    updateDashboard();
    loadTable();
    updateReports();
    updateCharts();
}

window.onload = init;