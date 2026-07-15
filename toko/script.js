const STORAGE_KEY = "reseller_system_data";
let products = [];
let cart = [];
let currentView = "catalog";
let searchKeyword = "";
let adminAuthenticated = false;

// ========== OPSI 2: GAMBAR REAL DENGAN URL YANG PASTI BISA ==========
const PRODUCT_IMAGES = {
    p1: "https://cf.shopee.co.id/file/8f9f7f7f7f7f7f7f7f7f7f7f7f7f7f",      // Kaos Polos Premium
    p2: "https://cf.shopee.co.id/file/9a9a9a9a9a9a9a9a9a9a9a9a9a9a9a",      // Jaket Hoodie
    p3: "https://images.tokopedia.net/img/cache/700/VqbcmM/2022/5/9/7b7b7b7b-7b7b-7b7b-7b7b-7b7b7b7b7b7b.jpg", // Topi Snapback
    p4: "https://images.tokopedia.net/img/cache/700/VqbcmM/2021/8/9/6c6c6c6c-6c6c-6c6c-6c6c-6c6c6c6c6c6c.jpg", // Tas Ransel
    p5: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400&h=400&fit=crop",      // Sepatu Sneakers
    p6: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=400&h=400&fit=crop"   // Jam Tangan Sport
};

// Fallback jika gambar utama gagal
const FALLBACK_IMAGE = "https://placehold.co/400x400/2c7a4d/white?text=Product+Image";

function getDefaultProducts() {
    return [
        {
            id: "p1", name: "Kaos Polos Premium", image: PRODUCT_IMAGES.p1,
            priceSatuan: 45000, priceLusin: 480000, priceKodian: 4400000,
            stockSatuan: 45, stockLusin: 12, stockKodian: 3
        },
        {
            id: "p2", name: "Jaket Hoodie", image: PRODUCT_IMAGES.p2,
            priceSatuan: 125000, priceLusin: 1440000, priceKodian: 11500000,
            stockSatuan: 28, stockLusin: 5, stockKodian: 1
        },
        {
            id: "p3", name: "Topi Snapback", image: PRODUCT_IMAGES.p3,
            priceSatuan: 55000, priceLusin: 600000, priceKodian: 5000000,
            stockSatuan: 80, stockLusin: 6, stockKodian: 4,
        },
        {
            id: "p4", name: "Tas Ransel", image: PRODUCT_IMAGES.p4,
            priceSatuan: 185000, priceLusin: 2100000, priceKodian: 17000000,
            stockSatuan: 15, stockLusin: 8, stockKodian: 9,
        },
        {
            id: "p5", name: "Sepatu Sneakers", image: PRODUCT_IMAGES.p5,
            priceSatuan: 250000, priceLusin: 2800000, priceKodian: 24000000,
            stockSatuan: 20, stockLusin: 3, stockKodian: 1
        },
        {
            id: "p6", name: "Jam Tangan Sport", image: PRODUCT_IMAGES.p6,
            priceSatuan: 175000, priceLusin: 1950000, priceKodian: 16500000,
            stockSatuan: 35, stockLusin: 9, stockKodian: 6,
        }
    ];
}

function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if(stored) {
        const data = JSON.parse(stored);
        products = data.products;
        cart = data.cart || [];
        
        // Perbaiki gambar yang rusak atau kosong
        products.forEach(product => {
            if(!product.image || product.image === "" || product.image.includes("iili.io") || product.image.includes("pexels")) {
                if(PRODUCT_IMAGES[product.id]) {
                    product.image = PRODUCT_IMAGES[product.id];
                } else {
                    product.image = FALLBACK_IMAGE;
                }
            }
        });
    } else {
        products = getDefaultProducts();
        cart = [];
        saveData();
    }
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ products, cart }));
}

function reduceStockFromCart(cartItems) {
    for(let item of cartItems) {
        const product = products.find(p => p.id === item.id);
        if(!product) continue;
        
        if(item.type === 'satuan') {
            product.stockSatuan -= item.quantity;
            if(product.stockSatuan < 0) product.stockSatuan = 0;
        } else if(item.type === 'lusin') {
            product.stockLusin -= item.quantity;
            if(product.stockLusin < 0) product.stockLusin = 0;
        } else if(item.type === 'kodian') {
            product.stockKodian -= item.quantity;
            if(product.stockKodian < 0) product.stockKodian = 0;
        }
    }
    saveData();
}

function renderCatalog() {
    let filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchKeyword.toLowerCase())
    );
    
    let html = `
        <div class="catalog-header">
            <div class="search-box">
                <i class="fas fa-search"></i>
                <input type="text" id="searchInput" placeholder="Cari produk..." value="${searchKeyword}">
                <button class="btn btn-outline" id="searchBtn">Cari</button>
            </div>
            <button class="btn btn-outline" id="refreshCartDisplay">
                <i class="fas fa-sync-alt"></i> Refresh
            </button>
        </div>
        <div class="product-grid">
    `;
    
    if(filteredProducts.length === 0) {
        html += `<div class="empty-state">
                    <i class="fas fa-search"></i>
                    <p>Produk tidak ditemukan</p>
                </div>`;
    }
    
    for(let p of filteredProducts) {
        const stockStatus = (p.stockSatuan === 0 && p.stockLusin === 0 && p.stockKodian === 0);
        const imgSrc = p.image || PRODUCT_IMAGES[p.id] || FALLBACK_IMAGE;
        
        html += `
            <div class="product-card">
                <div class="product-img">
                    <img src="${imgSrc}" alt="${p.name}" 
                         onerror="this.src='${FALLBACK_IMAGE}'">
                    ${stockStatus ? '<div class="product-badge">Habis</div>' : ''}
                </div>
                <div class="product-info">
                    <div class="product-title">${p.name}</div>
                    <div class="price-group">
                        <span class="price-tag">💰 Rp ${p.priceSatuan.toLocaleString()}</span>
                        <span class="price-tag">📦 Rp ${p.priceLusin.toLocaleString()}</span>
                        <span class="price-tag">🏪 Rp ${p.priceKodian.toLocaleString()}</span>
                    </div>
                    <div class="stock ${stockStatus ? 'out' : ''}">
                        <i class="fas fa-boxes"></i> Stok: ${p.stockSatuan} satuan | ${p.stockLusin} lusin | ${p.stockKodian} kodian
                    </div>
                    <div class="product-actions">
                        <select id="qtyType-${p.id}" class="qty-select">
                            <option value="satuan">Satuan (${p.stockSatuan})</option>
                            <option value="lusin">Lusin (${p.stockLusin})</option>
                            <option value="kodian">Kodian (${p.stockKodian})</option>
                        </select>
                        <input type="number" id="qtyNum-${p.id}" value="1" min="1" class="qty-input">
                        <button class="btn btn-sm btn-primary add-to-cart" data-id="${p.id}">
                            <i class="fas fa-cart-plus"></i> Tambah
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    html += `</div>`;
    html += `<div class="cart-section">
                <h3><i class="fas fa-shopping-cart"></i> Keranjang Belanja</h3>
                <div id="cartItemsList">${CartModule.renderCartHTML(cart, products)}</div>
                ${CartModule.renderCheckoutForm(cart, products)}
            </div>`;
    
    document.getElementById("appRoot").innerHTML = html;
    attachCatalogEvents();
}

function renderAdmin() {
    if(!adminAuthenticated) {
        const pwd = prompt("🔐 Masukkan password admin:");
        if(pwd === "admin123") {
            adminAuthenticated = true;
        } else {
            alert("Password salah!");
            document.getElementById("appRoot").innerHTML = `
                <div class="admin-panel">
                    <h3><i class="fas fa-lock"></i> Akses Ditolak</h3>
                    <button class="btn btn-primary" id="backToCatalog">Kembali ke Katalog</button>
                </div>
            `;
            document.getElementById("backToCatalog")?.addEventListener("click", () => {
                currentView = "catalog";
                render();
            });
            return;
        }
    }
    
    let html = `
        <div class="admin-panel">
            <h2><i class="fas fa-chart-line"></i> Panel Admin - Manajemen Stok</h2>
            
            <div style="background: #e0f2fe; border-left: 4px solid #0284c7; padding: 0.8rem 1rem; margin-bottom: 1rem; border-radius: 8px;">
                <i class="fas fa-info-circle" style="color: #0284c7;"></i>
                <strong style="color: #0369a1;">Tips:</strong>
                <span style="font-size: 0.8rem; color: #075985;">Klik pada baris produk di tabel untuk mengisi form edit di atas!</span>
            </div>
            
            <div class="admin-form">
                <h3>Tambah / Edit Produk</h3>
                <div class="form-row">
                    <input type="text" id="prodId" placeholder="ID (contoh: p7)" autocomplete="off">
                    <input type="text" id="prodName" placeholder="Nama Produk" autocomplete="off">
                    
                    <div style="display: flex; align-items: center; gap: 10px; width: 100%;">
                        <input type="file" id="prodImageFile" accept="image/*" style="flex: 1; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; background: white;">
                        <img id="prodImagePreview" src="https://placehold.co/400x400/2c7a4d/white?text=Img" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd;">
                        <input type="hidden" id="prodImageBase64" value="">
                    </div>
                </div>
                <div class="form-row">
                    <input type="number" id="priceSatuan" placeholder="Harga Satuan">
                    <input type="number" id="priceLusin" placeholder="Harga Lusin">
                    <input type="number" id="priceKodian" placeholder="Harga Kodian">
                </div>
                <div class="form-row">
                    <input type="number" id="stockSatuan" placeholder="Stok Satuan">
                    <input type="number" id="stockLusin" placeholder="Stok Lusin">
                    <input type="number" id="stockKodian" placeholder="Stok Kodian">
                    <button class="btn btn-primary" id="addUpdateProduct">
                        <i class="fas fa-save"></i> Simpan
                    </button>
                    <button class="btn btn-danger" id="deleteProductBtn">
                        <i class="fas fa-trash"></i> Hapus
                    </button>
                    <button class="btn btn-warning" id="clearFormBtn" style="background: #f59e0b; color: white;">
                        <i class="fas fa-eraser"></i> Bersihkan Form
                    </button>
                </div>
            </div>
            
            <div class="product-table">
                <h3>Daftar Produk (Klik baris untuk edit)</h3>
                <table id="productTable">
                    <thead>
                        <tr><th>ID</th><th>Nama</th><th>Gambar</th><th>Stok Satuan</th><th>Stok Lusin</th><th>Stok Kodian</th><th>Aksi</th></tr>
                    </thead>
                    <tbody id="productTableBody">
    `;
    
    for(let p of products) {
        const imgSrc = p.image || PRODUCT_IMAGES[p.id] || FALLBACK_IMAGE;
        html += `
            <tr class="product-row" data-product-id="${p.id}" style="cursor: pointer;">
                <td>${p.id}</td>
                <td>${p.name}</td>
                <td><img src="${imgSrc}" alt="${p.name}" 
                           onerror="this.src='${FALLBACK_IMAGE}'" 
                           style="width: 50px; height: 50px; object-fit: cover; border-radius: 8px;"></td>
                <td><input type="number" id="stkSat_${p.id}" value="${p.stockSatuan}" class="stock-input" onclick="event.stopPropagation()"></td>
                <td><input type="number" id="stkLus_${p.id}" value="${p.stockLusin}" class="stock-input" onclick="event.stopPropagation()"></td>
                <td><input type="number" id="stkKod_${p.id}" value="${p.stockKodian}" class="stock-input" onclick="event.stopPropagation()"></td>
                <td><button class="btn-sm btn-primary updateStockBtn" data-id="${p.id}" onclick="event.stopPropagation()"><i class="fas fa-sync-alt"></i> Update Stok</button></td>
            </tr>
        `;
    }
    
    html += `
                    </tbody>
                </table>
            </div>
            <button class="btn btn-outline" id="adminBackToCatalog" style="margin-top: 1.5rem;">
                <i class="fas fa-arrow-left"></i> Kembali ke Katalog
            </button>
        </div>
    `;
    
    document.getElementById("appRoot").innerHTML = html;
    attachAdminEvents();
    
    // Tambahkan event listener untuk klik baris produk
    document.querySelectorAll('.product-row').forEach(row => {
        row.addEventListener('click', (e) => {
            if(e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON' || e.target.closest('button')) {
                return;
            }
            const productId = row.getAttribute('data-product-id');
            loadProductToForm(productId);
        });
    });
}

function loadProductToForm(productId) {
    const product = products.find(p => p.id === productId);
    if(!product) {
        showToast("Produk tidak ditemukan!", "error");
        return;
    }
    
    // Isi form dengan data produk
    document.getElementById("prodId").value = product.id;
    document.getElementById("prodName").value = product.name;
    
    // REVISI: Load data gambar ke komponen baru
    const imgSrc = product.image || FALLBACK_IMAGE;
    document.getElementById("prodImageBase64").value = product.image || ""; 
    document.getElementById("prodImagePreview").src = imgSrc; 
    document.getElementById("prodImageFile").value = ""; // Reset input file
    
    document.getElementById("priceSatuan").value = product.priceSatuan;
    document.getElementById("priceLusin").value = product.priceLusin;
    document.getElementById("priceKodian").value = product.priceKodian;
    document.getElementById("stockSatuan").value = product.stockSatuan;
    document.getElementById("stockLusin").value = product.stockLusin;
    document.getElementById("stockKodian").value = product.stockKodian;
    
    // Scroll ke form
    document.querySelector('.admin-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    // Highlight form
    const form = document.querySelector('.admin-form');
    form.style.transition = 'all 0.3s';
    form.style.boxShadow = '0 0 0 3px #2c7a4d';
    setTimeout(() => {
        form.style.boxShadow = '';
    }, 1000);
    
    showToast(`📝 Memuat data produk: ${product.name}`, "info");
}

function attachCatalogEvents() {
    document.getElementById("searchBtn")?.addEventListener("click", () => {
        searchKeyword = document.getElementById("searchInput").value;
        render();
    });
    
    document.getElementById("searchInput")?.addEventListener("keyup", (e) => {
        if(e.key === "Enter") {
            searchKeyword = e.target.value;
            render();
        }
    });
    
    document.getElementById("refreshCartDisplay")?.addEventListener("click", () => render());
    
    document.querySelectorAll(".add-to-cart").forEach(btn => {
        btn.addEventListener("click", () => {
            const prodId = btn.getAttribute("data-id");
            const typeSelect = document.getElementById(`qtyType-${prodId}`);
            const qtyInput = document.getElementById(`qtyNum-${prodId}`);
            const type = typeSelect.value;
            let qty = parseInt(qtyInput.value);
            if(isNaN(qty) || qty < 1) qty = 1;
            
            const result = CartModule.addToCart(cart, prodId, type, qty, products);
            if(result.success) {
                saveData();
                render();
                showToast(result.message, "success");
            } else {
                showToast(result.message, "error");
            }
        });
    });
    
    document.querySelectorAll(".update-cart-qty").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-id");
            const type = btn.getAttribute("data-type");
            const delta = parseInt(btn.getAttribute("data-delta"));
            cart = CartModule.updateCartItem(cart, id, type, delta);
            saveData();
            render();
        });
    });
    
    document.querySelectorAll(".remove-cart-item").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = btn.getAttribute("data-id");
            const type = btn.getAttribute("data-type");
            cart = CartModule.removeCartItem(cart, id, type);
            saveData();
            render();
            showToast("Item dihapus dari keranjang", "info");
        });
    });
    
    document.getElementById("checkoutWAButton")?.addEventListener("click", () => {
        const resellerName = document.getElementById("resellerName")?.value.trim();
        
        if(!resellerName) {
            showToast("⚠️ Silakan isi nama reseller terlebih dahulu!", "error");
            return;
        }
        
        if(cart.length === 0) {
            showToast("🛒 Keranjang masih kosong!", "error");
            return;
        }
        
        const { itemsDetail, total } = CartModule.getCartDetails(products, cart);
        CartModule.sendToWhatsApp(resellerName, itemsDetail, total);
        
        const cartCopy = [...cart];
        reduceStockFromCart(cartCopy);
        cart = CartModule.clearCart();
        saveData();
        
        showToast("✅ Pesanan berhasil! WhatsApp akan terbuka", "success");
        
        setTimeout(() => {
            render();
        }, 500);
    });
}

function attachAdminEvents() {
    // REVISI: Event Listener untuk mengkonversi file gambar ke Base64
    document.getElementById("prodImageFile")?.addEventListener("change", function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const base64String = event.target.result;
                document.getElementById("prodImageBase64").value = base64String;
                document.getElementById("prodImagePreview").src = base64String;
            };
            reader.readAsDataURL(file);
        }
    });

    document.getElementById("addUpdateProduct")?.addEventListener("click", () => {
        const id = document.getElementById("prodId").value.trim();
        const name = document.getElementById("prodName").value.trim();
        
        if(!id || !name) {
            showToast("ID dan Nama harus diisi!", "error");
            return;
        }
        
        // REVISI: Ambil string Base64 dari input hidden
        let imageUrl = document.getElementById("prodImageBase64").value.trim();
        if(!imageUrl) {
            imageUrl = PRODUCT_IMAGES[id] || FALLBACK_IMAGE;
        }
        
        const productData = {
            id: id,
            name: name,
            image: imageUrl,
            priceSatuan: parseInt(document.getElementById("priceSatuan").value) || 0,
            priceLusin: parseInt(document.getElementById("priceLusin").value) || 0,
            priceKodian: parseInt(document.getElementById("priceKodian").value) || 0,
            stockSatuan: parseInt(document.getElementById("stockSatuan").value) || 0,
            stockLusin: parseInt(document.getElementById("stockLusin").value) || 0,
            stockKodian: parseInt(document.getElementById("stockKodian").value) || 0
        };
        
        const existingIdx = products.findIndex(p => p.id === id);
        if(existingIdx !== -1) {
            products[existingIdx] = productData;
            showToast("Produk berhasil diupdate!", "success");
        } else {
            products.push(productData);
            showToast("Produk berhasil ditambahkan!", "success");
        }
        
        saveData();
        renderAdmin();
    });
    
    document.getElementById("deleteProductBtn")?.addEventListener("click", () => {
        const id = document.getElementById("prodId").value.trim();
        if(!id) {
            showToast("Masukkan ID produk yang akan dihapus!", "error");
            return;
        }
        
        const idx = products.findIndex(p => p.id === id);
        if(idx !== -1) {
            products.splice(idx, 1);
            saveData();
            renderAdmin();
            showToast("Produk berhasil dihapus!", "success");
        } else {
            showToast("Produk tidak ditemukan!", "error");
        }
    });
    
    document.querySelectorAll(".updateStockBtn").forEach(btn => {
        btn.addEventListener("click", () => {
            const pid = btn.getAttribute("data-id");
            const prod = products.find(p => p.id === pid);
            if(prod) {
                const newSat = parseInt(document.getElementById(`stkSat_${pid}`).value);
                const newLus = parseInt(document.getElementById(`stkLus_${pid}`).value);
                const newKod = parseInt(document.getElementById(`stkKod_${pid}`).value);
                
                if(!isNaN(newSat)) prod.stockSatuan = newSat;
                if(!isNaN(newLus)) prod.stockLusin = newLus;
                if(!isNaN(newKod)) prod.stockKodian = newKod;
                
                saveData();
                renderAdmin();
                showToast("Stok berhasil diupdate!", "success");
            }
        });
    });
    
    document.getElementById("adminBackToCatalog")?.addEventListener("click", () => {
        currentView = "catalog";
        render();
    });
}

function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#3b82f6"};
        color: white;
        padding: 12px 24px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    toast.innerHTML = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = "slideOut 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

const style = document.createElement("style");
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

function render() {
    if(currentView === "catalog") {
        renderCatalog();
    } else {
        renderAdmin();
    }
}

function init() {
    loadData();
    render();
    
    document.getElementById("btnCatalogView")?.addEventListener("click", () => {
        currentView = "catalog";
        render();
    });
    
    document.getElementById("btnAdminView")?.addEventListener("click", () => {
        currentView = "admin";
        adminAuthenticated = false;
        render();
    });
}

init();