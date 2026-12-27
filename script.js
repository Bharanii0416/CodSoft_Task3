
// =====================================
// EXPENSEFLOW - EXPENSE TRACKER
// =====================================

const transactionForm = document.getElementById("transactionForm");
const transactionType = document.getElementById("transactionType");
const transactionTitle = document.getElementById("transactionTitle");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const transactionDate = document.getElementById("transactionDate");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const currentBalance = document.getElementById("currentBalance");

const transactionList = document.getElementById("transactionList");
const transactionCount = document.getElementById("transactionCount");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");
const submitBtn = document.getElementById("submitBtn");

let transactions = JSON.parse(
    localStorage.getItem("expenseFlowTransactions")
) || [];

let editId = null;

// Display Current Date
function displayCurrentDate() {
    const today = new Date();

    document.getElementById("currentDate").textContent =
        today.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    transactionDate.value = today.toISOString().split("T")[0];
}

// Save Transactions
function saveTransactions() {
    localStorage.setItem(
        "expenseFlowTransactions",
        JSON.stringify(transactions)
    );
}

// Format Currency
function formatCurrency(value) {
    return "₹" + value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Update Summary
function updateSummary() {
    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expense += transaction.amount;
        }
    });

    totalIncome.textContent = formatCurrency(income);
    totalExpense.textContent = formatCurrency(expense);
    currentBalance.textContent = formatCurrency(income - expense);
}

// Display Transactions
function displayTransactions() {
    transactionList.innerHTML = "";

    const searchValue = searchInput.value.toLowerCase();
    const selectedType = typeFilter.value;
    const selectedCategory = categoryFilter.value;

    const filteredTransactions = transactions.filter(transaction => {
        const matchesSearch =
            transaction.title.toLowerCase().includes(searchValue);

        const matchesType =
            selectedType === "all" || transaction.type === selectedType;

        const matchesCategory =
            selectedCategory === "all" ||
            transaction.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
    });

    transactionCount.textContent =
        filteredTransactions.length +
        (filteredTransactions.length === 1
            ? " Transaction"
            : " Transactions");

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML = `
            <div class="empty-message">
                <div class="empty-icon">💰</div>
                <h3>No Transactions Found</h3>
                <p>Add a transaction or change your filters.</p>
            </div>
        `;
        return;
    }

    filteredTransactions.sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    filteredTransactions.forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        // Updated Arrow Direction
        const icon = transaction.type === "income" ? "↙" : "↗";

        const amountClass = transaction.type === "income"
            ? "income-amount"
            : "expense-amount";

        const sign = transaction.type === "income" ? "+" : "-";

        item.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-icon">${icon}</div>

                <div class="transaction-details">
                    <h3>${escapeHTML(transaction.title)}</h3>
                    <p>${escapeHTML(transaction.category)} • ${formatDate(transaction.date)}</p>
                </div>
            </div>

            <div class="transaction-right">
                <div class="transaction-amount ${amountClass}">
                    ${sign}${formatCurrency(transaction.amount)}
                </div>

                <div class="transaction-actions">
                    <button class="edit-btn" data-id="${transaction.id}">
                        Edit
                    </button>
                    <button class="delete-btn" data-id="${transaction.id}">
                        Delete
                    </button>
                </div>
            </div>
        `;

        transactionList.appendChild(item);
    });
}

// Escape HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Format Date
function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Add or Update Transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = transactionTitle.value.trim();
    const amount = Number(amountInput.value);
    const type = transactionType.value;
    const category = categoryInput.value;
    const date = transactionDate.value;

    if (!title || !category || !date ||
        !Number.isFinite(amount) || amount <= 0) {
        alert("Please enter valid transaction details.");
        return;
    }

    if (editId !== null) {
        const index = transactions.findIndex(
            transaction => transaction.id === editId
        );

        if (index !== -1) {
            transactions[index] = {
                id: editId,
                title,
                amount,
                type,
                category,
                date
            };
        }

        editId = null;
        submitBtn.textContent = "+ Add Transaction";

    } else {
        const newTransaction = {
            id: Date.now(),
            title,
            amount,
            type,
            category,
            date
        };

        transactions.push(newTransaction);
    }

    saveTransactions();
    updateSummary();
    displayTransactions();

    transactionForm.reset();
    transactionDate.value = new Date().toISOString().split("T")[0];
});

// Edit and Delete Events
transactionList.addEventListener("click", function(event) {
    const id = Number(event.target.dataset.id);

    if (!id) return;

    if (event.target.classList.contains("edit-btn")) {
        editTransaction(id);
    }

    if (event.target.classList.contains("delete-btn")) {
        deleteTransaction(id);
    }
});

// Edit Transaction
function editTransaction(id) {
    const transaction = transactions.find(item => item.id === id);

    if (!transaction) return;

    editId = id;

    transactionType.value = transaction.type;
    transactionTitle.value = transaction.title;
    amountInput.value = transaction.amount;
    categoryInput.value = transaction.category;
    transactionDate.value = transaction.date;

    submitBtn.textContent = "Update Transaction";

    transactionForm.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Delete Transaction
function deleteTransaction(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    if (editId === id) {
        editId = null;
        transactionForm.reset();
        submitBtn.textContent = "+ Add Transaction";
        transactionDate.value = new Date().toISOString().split("T")[0];
    }

    saveTransactions();
    updateSummary();
    displayTransactions();
}

// Search and Filters
searchInput.addEventListener("input", displayTransactions);
typeFilter.addEventListener("change", displayTransactions);
categoryFilter.addEventListener("change", displayTransactions);

// Initial Setup
displayCurrentDate();
updateSummary();
displayTransactions();
