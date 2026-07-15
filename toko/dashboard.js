// dashboard.js - Modul Dashboard Keuangan & Stok

const DashboardModule = (function() {
    const DASHBOARD_STORAGE_KEY = "toko_collection_dashboard";
    
    let transactions = [];
    let inventoryMovements = [];
    
    function loadDashboardData() {
        const stored = localStorage.getItem(DASHBOARD_STORAGE_KEY);
        if (stored) {
            const data = JSON.parse(stored);
            transactions = data.transactions || [];
            inventoryMovements = data.inventoryMovements || [];
        } else {
            createSampleData();
        }
    }
    
    function saveDashboardData() {
        localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify({
            transactions,
            inventoryMovements
        }));
    }
    
    function formatDate(date) {
        const d = new Date(date);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    }
    
    function createSampleData() {
        const today = new Date();
        transactions = [
            { id: "TRX001", date: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(), type: "INCOME", amount: 1250000, description: "Penjualan Kaos Polos 5 pcs" },
            { id: "TRX002", date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), type: "INCOME", amount: 2400000, description: "Penjualan Jaket Hoodie 2 pcs" },
            { id: "TRX003", date: new Date(today.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(), type: "EXPENSE", amount: 3500000, description: "Pembelian stok Kaos Polos" },
            { id: "TRX004", date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(), type: "INCOME", amount: 875000, description: "Penjualan Topi Snapback 15 pcs" },
            { id: "TRX005", date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(), type: "EXPENSE", amount: 500000, description: "Biaya listrik dan internet" },
            { id: "TRX006", date: new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(), type: "INCOME", amount: 1850000, description: "Penjualan Tas Ransel 10 pcs" }
        ];
        
        inventoryMovements = [
            { id: "MOV001", date: new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000).toISOString(), productName: "Kaos Polos Premium", type: "IN", quantity: 12, description: "Restok dari supplier" },
            { id: "MOV002", date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), productName: "Kaos Polos Premium", type: "OUT", quantity: 5, description: "Penjualan ke customer" },
            { id: "MOV003", date: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(), productName: "Topi Snapback", type: "OUT", quantity: 15, description: "Penjualan ke customer" },
            { id: "MOV004", date: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(), productName: "Jaket Hoodie", type: "IN", quantity: 5, description: "Restok dari supplier" }
        ];
        
        saveDashboardData();
    }
    
    function getDashboardSummary(startDate, endDate) {
        let filteredTransactions = transactions;
        if (startDate && endDate) {
            filteredTransactions = transactions.filter(t => {
                const tDate = new Date(t.date);
                return tDate >= startDate && tDate <= endDate;
            });
        }
        
        let totalIncome = 0, totalExpense = 0;
        filteredTransactions.forEach(trans => {
            if (trans.type === "INCOME") totalIncome += trans.amount;
            else totalExpense += trans.amount;
        });
        
        return { totalIncome, totalExpense, profit: totalIncome - totalExpense, transactionCount: filteredTransactions.length };
    }
    
    function getTransactionsByDateRange(startDate, endDate) {
        if (!startDate && !endDate) return transactions;
        return transactions.filter(t => {
            const tDate = new Date(t.date);
            if (startDate && endDate) return tDate >= startDate && tDate <= endDate;
            return true;
        }).sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    
    function getInventoryStats() {
        let totalIn = 0, totalOut = 0;
        inventoryMovements.forEach(move => {
            if (move.type === "IN") totalIn += move.quantity;
            else totalOut += move.quantity;
        });
        return { totalIn, totalOut, totalMovements: inventoryMovements.length };
    }
    
    function getRecentTransactions(limit = 5) {
        return [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
    }
    
    function getRecentMovements(limit = 5) {
        return [...inventoryMovements].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, limit);
    }
    
    function addTransaction(transaction) {
        const newTransaction = { id: `TRX${String(transactions.length + 1).padStart(3, '0')}`, date: new Date().toISOString(), ...transaction };
        transactions.unshift(newTransaction);
        saveDashboardData();
        return newTransaction;
    }
    
    function addInventoryMovement(movement) {
        const newMovement = { id: `MOV${String(inventoryMovements.length + 1).padStart(3, '0')}`, date: new Date().toISOString(), ...movement };
        inventoryMovements.unshift(newMovement);
        saveDashboardData();
        return newMovement;
    }
    
    function deleteTransaction(transactionId) {
        transactions = transactions.filter(t => t.id !== transactionId);
        saveDashboardData();
    }
    
    function deleteInventoryMovement(movementId) {
        inventoryMovements = inventoryMovements.filter(m => m.id !== movementId);
        saveDashboardData();
    }
    
    function exportToCSV(type = "transactions") {
        let data = [], headers = [];
        if (type === "transactions") {
            headers = ["ID", "Tanggal", "Tipe", "Jumlah", "Deskripsi"];
            data = transactions.map(t => [t.id, formatDate(t.date), t.type === "INCOME" ? "Pemasukan" : "Pengeluaran", t.amount, t.description]);
        } else {
            headers = ["ID", "Tanggal", "Produk", "Tipe", "Jumlah", "Deskripsi"];
            data = inventoryMovements.map(m => [m.id, formatDate(m.date), m.productName, m.type === "IN" ? "Masuk" : "Keluar", m.quantity, m.description || ""]);
        }
        
        const csvContent = [headers, ...data].map(row => row.join(",")).join("\n");
        const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute("download", `${type}_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
    
    function init() { loadDashboardData(); }
    
    return {
        init, formatDate, getDashboardSummary, getTransactionsByDateRange, getInventoryStats,
        getRecentTransactions, getRecentMovements, addTransaction, addInventoryMovement,
        deleteTransaction, deleteInventoryMovement, exportToCSV,
        transactions, inventoryMovements
    };
})();

DashboardModule.init();