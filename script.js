
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

const form = document.getElementById("transactionForm");

const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const list = document.getElementById("transactionList");
const error = document.getElementById("formError");

// Set today's date
date.value = new Date().toISOString().split("T")[0];

// Save transactions
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Update summary
function updateSummary() {

    let income = 0;
    let expenses = 0;

    transactions.forEach(item => {

        if (item.type === "income") {
            income += item.amount;
        } else {
            expenses += item.amount;
        }

    });

    document.getElementById("totalIncome").textContent =
        "₹" + income.toFixed(2);

    document.getElementById("totalExpenses").textContent =
        "₹" + expenses.toFixed(2);

    document.getElementById("balance").textContent =
        "₹" + (income - expenses).toFixed(2);
}

// Display transactions
function displayTransactions() {

    const filter = document.getElementById("filterType").value;

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const filtered = transactions.filter(item => {

        const matchesType =
            filter === "all" || item.type === filter;

        const matchesSearch =
            item.description.toLowerCase().includes(search) ||
            item.category.toLowerCase().includes(search);

        return matchesType && matchesSearch;

    });

    list.innerHTML = "";

    filtered.forEach(item => {

        const li = document.createElement("li");

        li.className = `transaction-item ${item.type}`;

        const details = document.createElement("span");
        details.textContent =
            `${item.description} - ${item.category} (${item.date})`;

        const price = document.createElement("span");
        price.textContent =
            `${item.type === "income" ? "+" : "-"}₹${item.amount.toFixed(2)}`;

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-button";
        deleteBtn.type = "button";

        deleteBtn.addEventListener("click", () => {

            transactions = transactions.filter(
                transaction => transaction.id !== item.id
            );

            saveData();
            renderApp();

        });

        li.append(details, price, deleteBtn);

        list.appendChild(li);

    });

    const emptyState = document.getElementById("emptyState");

    emptyState.style.display =
        filtered.length === 0 ? "block" : "none";

    emptyState.querySelector("p").textContent =
        transactions.length === 0
        ? "No transactions yet. Add your first transaction!"
        : "No matching transactions found.";
}

// Category chart
function updateChart() {

    const chart = document.getElementById("categoryChart");

    const totals = {};

    transactions
        .filter(item => item.type === "expense")
        .forEach(item => {

            totals[item.category] =
                (totals[item.category] || 0) + item.amount;

        });

    chart.innerHTML = "";

    const entries = Object.entries(totals);

    if (entries.length === 0) {
        chart.textContent = "No expenses to display yet.";
        return;
    }

    const maximum = Math.max(...entries.map(entry => entry[1]));

    entries.forEach(([name, value]) => {

        const row = document.createElement("div");
        row.className = "chart-row";

        const label = document.createElement("strong");
        label.textContent = name;

        const track = document.createElement("div");
        track.className = "chart-track";

        const bar = document.createElement("div");
        bar.className = "chart-bar";
        bar.style.width = `${(value / maximum) * 100}%`;

        track.appendChild(bar);

        const price = document.createElement("span");
        price.textContent = "₹" + value.toFixed(2);

        row.append(label, track, price);
        chart.appendChild(row);

    });
}

// Refresh the complete application
function renderApp() {
    updateSummary();
    displayTransactions();
    updateChart();
}

// Add transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const descriptionValue = description.value.trim();
    const amountValue = Number(amount.value);

    if (
        !descriptionValue ||
        !amount.value ||
        !date.value
    ) {
        error.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
        error.textContent = "Enter an amount greater than zero.";
        amount.focus();
        return;
    }

    const transaction = {
        id: Date.now().toString(),
        description: descriptionValue,
        amount: amountValue,
        type: type.value,
        category: category.value,
        date: date.value
    };

    transactions.push(transaction);

    saveData();
    renderApp();

    form.reset();

    date.value = new Date().toISOString().split("T")[0];

    error.textContent = "";
});

// Filter transactions
document.getElementById("filterType")
    .addEventListener("change", displayTransactions);

// Search transactions
document.getElementById("searchInput")
    .addEventListener("input", displayTransactions);

// Initial display
renderApp();
