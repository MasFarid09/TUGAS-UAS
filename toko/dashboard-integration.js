// dashboard-integration.js - DENGAN PASSWORD PROTECTION

window.currentView = window.currentView || "catalog";
let dashboardAuthenticated = false;
let currentStartDate = null;
let currentEndDate = null;
let simpleChart = null;

function formatDateToDMY(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
}

function formatDateToYMD(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('/');
    if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
    return dateStr;
}

function getAvailableProducts() {
    if (window.products && window.products.length > 0) {
        return window.products;
    }
    return [
        { id: "p1", name: "Kaos Polos Premium" },
        { id: "p2", name: "Jaket Hoodie" },
        { id: "p3", name: "Topi Snapback" },
        { id: "p4", name: "Tas Ransel" },
        { id: "p5", name: "Sepatu Sneakers" },
        { id: "p6", name: "Jam Tangan Sport" }
    ];
}

// Fungsi untuk memeriksa password dashboard
function checkDashboardPassword() {
    const password = prompt("🔐 Masukkan password dashboard:");
    if (password === "admin123") {
        dashboardAuthenticated = true;
        renderDashboard();
        return true;
    } else if (password !== null) {
        alert("❌ Password salah! Akses ditolak.");
        // Kembali ke katalog jika password salah
        window.currentView = "catalog";
        if (typeof render === 'function') render();
        return false;
    } else {
        // User membatalkan, kembali ke katalog
        window.currentView = "catalog";
        if (typeof render === 'function') render();
        return false;
    }
}

function renderDashboard() {
    const appRoot = document.getElementById("appRoot");
    if (!appRoot) return;
    
    // Jika belum terautentikasi, cek password
    if (!dashboardAuthenticated) {
        appRoot.innerHTML = `
            <div class="admin-panel" style="text-align: center; padding: 3rem;">
                <i class="fas fa-lock" style="font-size: 4rem; color: #2c7a4d; margin-bottom: 1rem;"></i>
                <h3>Akses Dashboard Terbatas</h3>
                <p style="margin: 1rem 0; color: #6c757d;">Halaman ini hanya untuk admin.</p>
                <button class="btn btn-primary" id="unlockDashboardBtn">
                    <i class="fas fa-key"></i> Masukkan Password
                </button>
                <button class="btn btn-outline" id="backToCatalogFromDashboard" style="margin-left: 0.5rem;">
                    <i class="fas fa-arrow-left"></i> Kembali ke Katalog
                </button>
            </div>
        `;
        
        document.getElementById('unlockDashboardBtn')?.addEventListener('click', () => {
            checkDashboardPassword();
        });
        document.getElementById('backToCatalogFromDashboard')?.addEventListener('click', () => {
            window.currentView = "catalog";
            if (typeof render === 'function') render();
        });
        return;
    }
    
    let startDateObj = null, endDateObj = null;
    if (currentStartDate) {
        const parts = currentStartDate.split('/');
        if (parts.length === 3) startDateObj = new Date(parts[2], parts[1] - 1, parts[0]);
    }
    if (currentEndDate) {
        const parts = currentEndDate.split('/');
        if (parts.length === 3) {
            endDateObj = new Date(parts[2], parts[1] - 1, parts[0]);
            endDateObj.setHours(23, 59, 59);
        }
    }
    
    const summary = DashboardModule.getDashboardSummary(startDateObj, endDateObj);
    const inventoryStats = DashboardModule.getInventoryStats();
    const recentTransactions = DashboardModule.getRecentTransactions(5);
    const recentMovements = DashboardModule.getRecentMovements(5);
    const filteredTransactions = DashboardModule.getTransactionsByDateRange(startDateObj, endDateObj);
    
    const formatRupiah = (num) => `Rp ${num.toLocaleString()}`;
    let incomeTotal = 0, expenseTotal = 0;
    filteredTransactions.forEach(t => {
        if (t.type === "INCOME") incomeTotal += t.amount;
        else expenseTotal += t.amount;
    });
    
    const startDateValue = currentStartDate ? formatDateToYMD(currentStartDate) : '';
    const endDateValue = currentEndDate ? formatDateToYMD(currentEndDate) : '';
    
    appRoot.innerHTML = `
        <div class="dashboard-container">
            <div class="dashboard-header">
                <h2><i class="fas fa-chart-line"></i> Dashboard Keuangan</h2>
                <div class="dashboard-actions">
                    <button class="btn btn-primary" id="addTransactionBtn"><i class="fas fa-plus"></i> Tambah Transaksi</button>
                    <button class="btn btn-outline" id="addStockMovementBtn"><i class="fas fa-boxes"></i> Catat Stok</button>
                    <button class="btn btn-outline" id="exportDataBtn"><i class="fas fa-download"></i> Export</button>
                    <button class="btn btn-outline" id="logoutDashboardBtn" style="border-color: #ef4444; color: #ef4444;">
                        <i class="fas fa-sign-out-alt"></i> Logout
                    </button>
                </div>
            </div>
            
            <div class="date-filter-section">
                <div class="date-range">
                    <div class="date-input-wrapper">
                        <input type="date" id="startDate" class="date-input" value="${startDateValue}" placeholder="Dari">
                    </div>
                    <span class="date-separator">→</span>
                    <div class="date-input-wrapper">
                        <input type="date" id="endDate" class="date-input" value="${endDateValue}" placeholder="Sampai">
                    </div>
                    <button class="btn-filter" id="applyDateFilter"><i class="fas fa-search"></i> Tampilkan</button>
                    <button class="btn-reset" id="resetDateFilter"><i class="fas fa-undo"></i> Reset</button>
                </div>
                <div class="date-range-info">
                    ${currentStartDate && currentEndDate ? `<i class="fas fa-calendar-week"></i> Menampilkan data dari ${currentStartDate} - ${currentEndDate}` : '<i class="fas fa-calendar-alt"></i> Menampilkan semua data (tanpa filter tanggal)'}
                </div>
            </div>
            
            <div class="stats-grid">
                <div class="stat-card income">
                    <div class="stat-icon"><i class="fas fa-arrow-down"></i></div>
                    <div class="stat-info"><h3>TOTAL PEMASUKAN</h3><p class="stat-value">${formatRupiah(summary.totalIncome)}</p></div>
                </div>
                <div class="stat-card expense">
                    <div class="stat-icon"><i class="fas fa-arrow-up"></i></div>
                    <div class="stat-info"><h3>TOTAL PENGELUARAN</h3><p class="stat-value">${formatRupiah(summary.totalExpense)}</p></div>
                </div>
                <div class="stat-card profit ${summary.profit >= 0 ? 'positive' : 'negative'}">
                    <div class="stat-icon"><i class="fas fa-chart-simple"></i></div>
                    <div class="stat-info"><h3>LABA BERSIH</h3><p class="stat-value">${formatRupiah(summary.profit)}</p></div>
                </div>
                <div class="stat-card inventory">
                    <div class="stat-icon"><i class="fas fa-box"></i></div>
                    <div class="stat-info"><h3>PERGERAKAN STOK</h3><p class="stat-value">${inventoryStats.totalMovements}</p><small>📦 Masuk: ${inventoryStats.totalIn} | 📤 Keluar: ${inventoryStats.totalOut}</small></div>
                </div>
            </div>
            
            <div class="chart-section">
                <h3><i class="fas fa-chart-simple"></i> Grafik Pemasukan vs Pengeluaran</h3>
                <div class="chart-container"><canvas id="incomeExpenseChart"></canvas></div>
            </div>
            
            <div class="data-section">
                <div class="section-header"><h3><i class="fas fa-history"></i> Transaksi Terbaru</h3><button class="btn-text" id="viewAllTransactions">Lihat Semua →</button></div>
                <div class="table-wrapper"><table class="data-table"><thead><tr><th>Tanggal</th><th>Tipe</th><th>Deskripsi</th><th>Jumlah</th><th>Aksi</th></tr></thead><tbody id="recentTransactionsBody">${renderTransactionsRows(recentTransactions)}</tbody></table></div>
            </div>
            
            <div class="data-section">
                <div class="section-header"><h3><i class="fas fa-exchange-alt"></i> Pergerakan Stok Terbaru</h3><button class="btn-text" id="viewAllMovements">Lihat Semua →</button></div>
                <div class="movements-simple" id="recentMovementsBody">${renderMovementsRows(recentMovements)}</div>
            </div>
        </div>
    `;
    
    setTimeout(() => createChart(incomeTotal, expenseTotal), 100);
    attachEvents();
}

function renderTransactionsRows(transactions) {
    if (!transactions || transactions.length === 0) return `<td><td colspan="5" style="text-align:center;">Belum ada transaksi</td></tr>`;
    return transactions.map(t => `
        <tr>
            <td>${DashboardModule.formatDate(t.date)}</td>
            <td><span class="badge ${t.type === 'INCOME' ? 'badge-success' : 'badge-danger'}">${t.type === 'INCOME' ? '📥 Pemasukan' : '📤 Pengeluaran'}</span></td>
            <td>${t.description}</td>
            <td class="${t.type === 'INCOME' ? 'text-success' : 'text-danger'}">${t.type === 'INCOME' ? '+' : '-'} Rp ${t.amount.toLocaleString()}</td>
            <td><button class="btn-icon delete-transaction" data-id="${t.id}"><i class="fas fa-trash"></i></button></td>
        </tr>
    `).join('');
}

function renderMovementsRows(movements) {
    if (!movements || movements.length === 0) return `<div style="text-align:center; padding:2rem;">Belum ada pergerakan stok</div>`;
    return movements.map(m => `
        <div class="movement-item">
            <div class="movement-info">
                <span class="movement-product">${m.productName}</span>
                <span class="movement-desc">${m.description || '-'}</span>
                <span class="movement-date">${DashboardModule.formatDate(m.date)}</span>
            </div>
            <div class="movement-stats"><div class="movement-quantity ${m.type === 'IN' ? 'in' : 'out'}">${m.type === 'IN' ? '➕' : '➖'} ${m.quantity} pcs</div></div>
            <button class="btn-icon delete-movement" data-id="${m.id}"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');
}

function createChart(incomeTotal, expenseTotal) {
    const ctx = document.getElementById('incomeExpenseChart')?.getContext('2d');
    if (!ctx) return;
    if (simpleChart) simpleChart.destroy();
    simpleChart = new Chart(ctx, {
        type: 'bar',
        data: { labels: ['Pemasukan', 'Pengeluaran'], datasets: [{ label: 'Jumlah (Rp)', data: [incomeTotal, expenseTotal], backgroundColor: ['#10b981', '#ef4444'], borderRadius: 8, barPercentage: 0.6 }] },
        options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => `Rp ${ctx.raw.toLocaleString()}` } } }, scales: { y: { beginAtZero: true, ticks: { callback: (v) => 'Rp ' + v.toLocaleString() } } } }
    });
}

function attachEvents() {
    document.getElementById('addTransactionBtn')?.addEventListener('click', showTransactionModal);
    document.getElementById('addStockMovementBtn')?.addEventListener('click', showInventoryModal);
    document.getElementById('exportDataBtn')?.addEventListener('click', showExportMenu);
    document.getElementById('viewAllTransactions')?.addEventListener('click', showAllTransactions);
    document.getElementById('viewAllMovements')?.addEventListener('click', showAllMovements);
    document.getElementById('applyDateFilter')?.addEventListener('click', applyDateFilter);
    document.getElementById('resetDateFilter')?.addEventListener('click', resetDateFilter);
    document.getElementById('logoutDashboardBtn')?.addEventListener('click', logoutDashboard);
    
    document.querySelectorAll('.delete-transaction').forEach(btn => {
        btn.addEventListener('click', () => { if (confirm('Hapus transaksi ini?')) { DashboardModule.deleteTransaction(btn.dataset.id); renderDashboard(); showToast('Transaksi dihapus'); } });
    });
    document.querySelectorAll('.delete-movement').forEach(btn => {
        btn.addEventListener('click', () => { if (confirm('Hapus pergerakan stok ini?')) { DashboardModule.deleteInventoryMovement(btn.dataset.id); renderDashboard(); showToast('Pergerakan stok dihapus'); } });
    });
}

function logoutDashboard() {
    dashboardAuthenticated = false;
    window.currentView = "catalog";
    if (typeof render === 'function') render();
    showToast('🔒 Anda telah logout dari dashboard', 'info');
}

function applyDateFilter() {
    const startVal = document.getElementById('startDate')?.value;
    const endVal = document.getElementById('endDate')?.value;
    currentStartDate = startVal ? formatDateToDMY(startVal) : null;
    currentEndDate = endVal ? formatDateToDMY(endVal) : null;
    renderDashboard();
}

function resetDateFilter() {
    currentStartDate = null;
    currentEndDate = null;
    const startInput = document.getElementById('startDate');
    const endInput = document.getElementById('endDate');
    if (startInput) startInput.value = '';
    if (endInput) endInput.value = '';
    renderDashboard();
}

function showTransactionModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header"><h3><i class="fas fa-plus-circle"></i> Tambah Transaksi</h3><button class="modal-close">&times;</button></div>
            <form id="transactionForm">
                <div class="form-group"><label>Tipe Transaksi</label><select name="type" required><option value="INCOME">📥 Pemasukan</option><option value="EXPENSE">📤 Pengeluaran</option></select></div>
                <div class="form-group"><label>Jumlah (Rp)</label><input type="number" name="amount" required min="0" step="1000" placeholder="0"></div>
                <div class="form-group"><label>Deskripsi</label><input type="text" name="description" required placeholder="Contoh: Penjualan kaos 5 pcs"></div>
                <div class="form-actions"><button type="button" class="btn btn-outline modal-cancel">Batal</button><button type="submit" class="btn btn-primary">Simpan</button></div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    modal.querySelector('.modal-close')?.addEventListener('click', close);
    modal.querySelector('.modal-cancel')?.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    modal.querySelector('#transactionForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        DashboardModule.addTransaction({ type: fd.get('type'), amount: parseInt(fd.get('amount')), description: fd.get('description') });
        close();
        renderDashboard();
        showToast('✅ Transaksi berhasil ditambahkan');
    });
}

function showInventoryModal() {
    const products = getAvailableProducts();
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-boxes"></i> Catat Pergerakan Stok</h3>
                <button class="modal-close">&times;</button>
            </div>
            <form id="inventoryForm">
                <div class="form-group">
                    <label>Produk *</label>
                    <select name="productId" id="productSelect" required>
                        <option value="">-- Pilih Produk --</option>
                        ${products.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Tipe *</label>
                    <select name="type" id="typeSelect" required>
                        <option value="IN">📦 Stok Masuk (Restok)</option>
                        <option value="OUT">📤 Stok Keluar (Penjualan)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Jumlah *</label>
                    <input type="number" name="quantity" id="quantityInput" required min="1" value="1">
                </div>
                <div class="form-group">
                    <label>Deskripsi (opsional)</label>
                    <input type="text" name="description" id="descriptionInput" placeholder="Contoh: Restok dari supplier">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn btn-outline modal-cancel">Batal</button>
                    <button type="submit" class="btn btn-primary">Simpan</button>
                </div>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const closeModal = () => modal.remove();
    modal.querySelector('.modal-close')?.addEventListener('click', closeModal);
    modal.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    
    const form = modal.querySelector('#inventoryForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const productSelect = document.getElementById('productSelect');
        const productId = productSelect.value;
        const product = products.find(p => p.id === productId);
        
        if (!productId || !product) {
            showToast('❌ Silakan pilih produk terlebih dahulu!', 'error');
            return;
        }
        
        const type = document.getElementById('typeSelect').value;
        const quantity = parseInt(document.getElementById('quantityInput').value);
        const description = document.getElementById('descriptionInput').value;
        
        if (!quantity || quantity < 1) {
            showToast('❌ Jumlah harus diisi minimal 1!', 'error');
            return;
        }
        
        DashboardModule.addInventoryMovement({
            productId: productId,
            productName: product.name,
            type: type,
            quantity: quantity,
            description: description || undefined
        });
        
        closeModal();
        renderDashboard();
        showToast('✅ Pergerakan stok berhasil dicatat!', 'success');
    });
}

function showExportMenu() {
    const menu = document.createElement('div');
    menu.className = 'modal-overlay';
    menu.innerHTML = `<div class="modal-content" style="max-width:350px"><div class="modal-header"><h3><i class="fas fa-download"></i> Export Data</h3><button class="modal-close">&times;</button></div><div style="padding:1rem"><button class="btn btn-primary" id="exportTransactions" style="width:100%;margin-bottom:0.5rem">📄 Export Transaksi (CSV)</button><button class="btn btn-outline" id="exportMovements" style="width:100%">📦 Export Pergerakan Stok (CSV)</button></div></div>`;
    document.body.appendChild(menu);
    const close = () => menu.remove();
    menu.querySelector('.modal-close')?.addEventListener('click', close);
    menu.addEventListener('click', (e) => { if (e.target === menu) close(); });
    menu.querySelector('#exportTransactions')?.addEventListener('click', () => { DashboardModule.exportToCSV('transactions'); close(); showToast('✅ Export transaksi selesai'); });
    menu.querySelector('#exportMovements')?.addEventListener('click', () => { DashboardModule.exportToCSV('movements'); close(); showToast('✅ Export pergerakan stok selesai'); });
}

function showAllTransactions() {
    if (!dashboardAuthenticated) {
        renderDashboard();
        return;
    }
    
    const appRoot = document.getElementById("appRoot");
    const transactions = DashboardModule.transactions;
    appRoot.innerHTML = `
        <div class="view-all-container">
            <div class="view-all-header"><h2><i class="fas fa-history"></i> Semua Transaksi</h2><button class="btn btn-outline" id="backToDashboard"><i class="fas fa-arrow-left"></i> Kembali</button></div>
            <div class="filter-bar"><input type="text" id="searchTransaction" placeholder="Cari deskripsi..."><select id="filterTransactionType"><option value="all">Semua</option><option value="INCOME">Pemasukan</option><option value="EXPENSE">Pengeluaran</option></select></div>
            <div class="table-wrapper"><table class="data-table"><thead><tr><th>Tanggal</th><th>Tipe</th><th>Deskripsi</th><th>Jumlah</th><th>Aksi</th></tr></thead><tbody id="allTransactionsBody">${renderAllTransactionsRows(transactions)}</tbody></table></div>
        </div>
    `;
    const filter = () => {
        const keyword = document.getElementById('searchTransaction')?.value.toLowerCase() || '';
        const type = document.getElementById('filterTransactionType')?.value || 'all';
        let filtered = transactions;
        if (keyword) filtered = filtered.filter(t => t.description.toLowerCase().includes(keyword));
        if (type !== 'all') filtered = filtered.filter(t => t.type === type);
        document.getElementById('allTransactionsBody').innerHTML = renderAllTransactionsRows(filtered);
        attachDeleteEvents();
    };
    document.getElementById('searchTransaction')?.addEventListener('input', filter);
    document.getElementById('filterTransactionType')?.addEventListener('change', filter);
    document.getElementById('backToDashboard')?.addEventListener('click', () => renderDashboard());
    attachDeleteEvents();
}

function renderAllTransactionsRows(transactions) {
    if (!transactions || transactions.length === 0) return `<td><td colspan="5" style="text-align:center">Tidak ada transaksi</td></tr>`;
    return transactions.map(t => `
        <tr>
            <td>${DashboardModule.formatDate(t.date)}</td>
            <td><span class="badge ${t.type === 'INCOME' ? 'badge-success' : 'badge-danger'}">${t.type === 'INCOME' ? '📥 Pemasukan' : '📤 Pengeluaran'}</span></td>
            <td>${t.description}</td>
            <td class="${t.type === 'INCOME' ? 'text-success' : 'text-danger'}">${t.type === 'INCOME' ? '+' : '-'} Rp ${t.amount.toLocaleString()}</td>
            <td><button class="btn-icon delete-transaction" data-id="${t.id}"><i class="fas fa-trash"></i></button></td>
        </tr>
    `).join('');
}

function showAllMovements() {
    if (!dashboardAuthenticated) {
        renderDashboard();
        return;
    }
    
    const appRoot = document.getElementById("appRoot");
    const movements = DashboardModule.inventoryMovements;
    appRoot.innerHTML = `
        <div class="view-all-container">
            <div class="view-all-header"><h2><i class="fas fa-exchange-alt"></i> Semua Pergerakan Stok</h2><button class="btn btn-outline" id="backToDashboard"><i class="fas fa-arrow-left"></i> Kembali</button></div>
            <div class="filter-bar"><input type="text" id="searchMovement" placeholder="Cari produk..."><select id="filterMovementType"><option value="all">Semua</option><option value="IN">Stok Masuk</option><option value="OUT">Stok Keluar</option></select></div>
            <div class="movements-simple" id="allMovementsBody">${renderAllMovementsRows(movements)}</div>
        </div>
    `;
    const filter = () => {
        const keyword = document.getElementById('searchMovement')?.value.toLowerCase() || '';
        const type = document.getElementById('filterMovementType')?.value || 'all';
        let filtered = movements;
        if (keyword) filtered = filtered.filter(m => m.productName.toLowerCase().includes(keyword));
        if (type !== 'all') filtered = filtered.filter(m => m.type === type);
        document.getElementById('allMovementsBody').innerHTML = renderAllMovementsRows(filtered);
        attachMovementDeleteEvents();
    };
    document.getElementById('searchMovement')?.addEventListener('input', filter);
    document.getElementById('filterMovementType')?.addEventListener('change', filter);
    document.getElementById('backToDashboard')?.addEventListener('click', () => renderDashboard());
    attachMovementDeleteEvents();
}

function renderAllMovementsRows(movements) {
    if (!movements || movements.length === 0) return `<div style="text-align:center; padding:2rem;">Tidak ada pergerakan stok</div>`;
    return movements.map(m => `
        <div class="movement-item">
            <div class="movement-info">
                <span class="movement-product">${m.productName}</span>
                <span class="movement-desc">${m.description || '-'}</span>
                <span class="movement-date">${DashboardModule.formatDate(m.date)}</span>
            </div>
            <div class="movement-stats"><div class="movement-quantity ${m.type === 'IN' ? 'in' : 'out'}">${m.type === 'IN' ? '➕' : '➖'} ${m.quantity} pcs</div></div>
            <button class="btn-icon delete-movement-all" data-id="${m.id}"><i class="fas fa-trash"></i></button>
        </div>
    `).join('');
}

function attachDeleteEvents() {
    document.querySelectorAll('.delete-transaction').forEach(btn => {
        btn.addEventListener('click', () => { if (confirm('Hapus transaksi ini?')) { DashboardModule.deleteTransaction(btn.dataset.id); showAllTransactions(); showToast('✅ Transaksi dihapus'); } });
    });
}

function attachMovementDeleteEvents() {
    document.querySelectorAll('.delete-movement-all, .delete-movement').forEach(btn => {
        btn.addEventListener('click', () => { if (confirm('Hapus pergerakan stok ini?')) { DashboardModule.deleteInventoryMovement(btn.dataset.id); showAllMovements(); showToast('✅ Pergerakan stok dihapus'); } });
    });
}

function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.style.cssText = `position:fixed; bottom:20px; right:20px; background:${type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#3b82f6"}; color:white; padding:12px 24px; border-radius:12px; font-size:14px; font-weight:500; z-index:1001; animation:slideIn 0.3s ease; box-shadow:0 4px 12px rgba(0,0,0,0.15);`;
    toast.innerHTML = message;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.animation = "slideOut 0.3s ease"; setTimeout(() => toast.remove(), 300); }, 3000);
}

// Navigation
document.addEventListener('DOMContentLoaded', function() {
    const catalogBtn = document.getElementById('btnCatalogView');
    const adminBtn = document.getElementById('btnAdminView');
    const dashboardBtn = document.getElementById('btnDashboardView');
    
    if (catalogBtn) catalogBtn.addEventListener('click', () => { 
        window.currentView = "catalog"; 
        dashboardAuthenticated = false;
        if (typeof render === 'function') render(); 
    });
    
    if (adminBtn) adminBtn.addEventListener('click', () => { 
        window.currentView = "admin"; 
        dashboardAuthenticated = false;
        if (typeof render === 'function') render(); 
    });
    
    if (dashboardBtn) dashboardBtn.addEventListener('click', () => { 
        window.currentView = "dashboard"; 
        dashboardAuthenticated = false;
        renderDashboard(); 
    });
    
    const originalRender = window.render;
    window.render = function() {
        if (window.currentView === "dashboard") renderDashboard();
        else if (originalRender) originalRender();
    };
});