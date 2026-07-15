const CartModule = (function() {
    const WA_NUMBER = "6288239706519";
    
    function getCartDetails(products, cart) {
        let itemsDetail = [];
        let total = 0;
        
        for(let cartItem of cart) {
            const product = products.find(p => p.id === cartItem.id);
            if(!product) continue;
            
            let harga = 0;
            let typeLabel = "";
            let typeIcon = "";
            
            if(cartItem.type === 'satuan') {
                harga = product.priceSatuan;
                typeLabel = "Satuan";
                typeIcon = "🔹";
            } else if(cartItem.type === 'lusin') {
                harga = product.priceLusin;
                typeLabel = "Lusin (12 pcs)";
                typeIcon = "📦";
            } else {
                harga = product.priceKodian;
                typeLabel = "Kodian (100 pcs)";
                typeIcon = "🏪";
            }
            
            const subtotal = harga * cartItem.quantity;
            total += subtotal;
            
            itemsDetail.push({
                id: cartItem.id,
                name: product.name,
                quantity: cartItem.quantity,
                type: typeLabel,
                typeIcon: typeIcon,
                typeKey: cartItem.type,
                unitPrice: harga,
                subtotal: subtotal
            });
        }
        
        return { itemsDetail, total };
    }
    
    function addToCart(cart, productId, type, quantity, products) {
        const product = products.find(p => p.id === productId);
        if(!product) {
            return { success: false, message: "Produk tidak ditemukan" };
        }
        
        let stockAvail = 0;
        if(type === 'satuan') stockAvail = product.stockSatuan;
        else if(type === 'lusin') stockAvail = product.stockLusin;
        else stockAvail = product.stockKodian;
        
        if(stockAvail < quantity) {
            return { 
                success: false, 
                message: `⚠️ Stok tidak mencukupi!\nTersedia: ${stockAvail} ${type}` 
            };
        }
        
        const existingIdx = cart.findIndex(c => c.id === productId && c.type === type);
        if(existingIdx !== -1) {
            cart[existingIdx].quantity += quantity;
        } else {
            cart.push({ 
                id: productId, 
                type: type, 
                quantity: quantity, 
                name: product.name 
            });
        }
        
        return { success: true, message: "✅ Produk ditambahkan ke keranjang!", cart };
    }
    
    function updateCartItem(cart, productId, type, delta) {
        const idx = cart.findIndex(c => c.id === productId && c.type === type);
        if(idx !== -1) {
            let newQty = cart[idx].quantity + delta;
            if(newQty <= 0) {
                cart.splice(idx, 1);
            } else {
                cart[idx].quantity = newQty;
            }
        }
        return cart;
    }
    
    function removeCartItem(cart, productId, type) {
        const idx = cart.findIndex(c => c.id === productId && c.type === type);
        if(idx !== -1) {
            cart.splice(idx, 1);
        }
        return cart;
    }
    
    function clearCart() {
        return [];
    }
    
    function generateWAMessage(resellerName, itemsDetail, total, orderDate) {
        let message = `*🛍️ ORDER BARU - TOKO COLLECTION*\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n`;
        message += `*👤 Nama:* ${resellerName}\n`;
        message += `*📅 Tanggal:* ${orderDate}\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n\n`;
        message += `*📋 DETAIL PESANAN:*\n`;
        
        itemsDetail.forEach((item, idx) => {
            message += `\n${idx+1}. *${item.name}*\n`;
            message += `   ${item.typeIcon} ${item.type}\n`;
            message += `   🔢 Jumlah: ${item.quantity}\n`;
            message += `   💰 Harga: Rp ${item.unitPrice.toLocaleString()}\n`;
            message += `   └─ Subtotal: Rp ${item.subtotal.toLocaleString()}\n`;
        });
        
        message += `\n━━━━━━━━━━━━━━━━━━━━\n`;
        message += `*💰 TOTAL BELANJA:*\n`;
        message += `*Rp ${total.toLocaleString()}*\n`;
        message += `━━━━━━━━━━━━━━━━━━━━\n\n`;
        message += `*📦 Catatan:*\n`;
        message += `Mohon konfirmasi stok sebelum pengiriman.\n\n`;
        message += `_Pesan ini dibuat otomatis oleh sistem._\n`;
        message += `Terima kasih 🙏`;
        
        return message;
    }
    
    function sendToWhatsApp(resellerName, itemsDetail, total) {
        const orderDate = new Date().toLocaleString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const message = generateWAMessage(resellerName, itemsDetail, total, orderDate);
        const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
        
        window.open(waLink, "_blank");
        return message;
    }
    
    function renderCartHTML(cart, products) {
        const cartDetails = getCartDetails(products, cart);
        
        if(cart.length === 0) {
            return `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Keranjang belanja masih kosong</p>
                    <small>Yuk, belanja dulu!</small>
                </div>
            `;
        }
        
        let html = '';
        for(let item of cartDetails.itemsDetail) {
            html += `
                <div class="cart-item" data-cartid="${item.id}_${item.typeKey}">
                    <div class="cart-item-info">
                        <strong><i class="fas fa-box"></i> ${item.name}</strong><br>
                        <small>${item.typeIcon} ${item.type}</small><br>
                        <span style="font-size:0.85rem;">${item.quantity} × Rp ${item.unitPrice.toLocaleString()}</span>
                        = <strong style="color: #2c7a4d;">Rp ${item.subtotal.toLocaleString()}</strong>
                    </div>
                    <div class="cart-item-qty">
                        <button class="btn-sm btn-outline update-cart-qty" data-id="${item.id}" data-type="${item.typeKey}" data-delta="-1">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span style="min-width: 40px; text-align: center; font-weight: 600;">${item.quantity}</span>
                        <button class="btn-sm btn-outline update-cart-qty" data-id="${item.id}" data-type="${item.typeKey}" data-delta="1">
                            <i class="fas fa-plus"></i>
                        </button>
                        <button class="btn-sm btn-danger remove-cart-item" data-id="${item.id}" data-type="${item.typeKey}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }
        
        return html;
    }
    
    function renderCheckoutForm(cart, products) {
        const { total } = getCartDetails(products, cart);
        
        return `
            <div class="cart-total">
                <i class="fas fa-calculator"></i> Total Belanja: 
                <span style="font-size: 1.8rem; color: #2c7a4d;">Rp ${total.toLocaleString()}</span>
            </div>
            <div class="reseller-name-input">
                <i class="fas fa-user" style="color: var(--gray);"></i>
                <input type="text" id="resellerName" placeholder="Masukkan nama reseller / pembeli" autocomplete="off">
                <button id="checkoutWAButton" class="btn btn-primary">
                    <i class="fab fa-whatsapp"></i> Checkout via WhatsApp
                </button>
            </div>
        `;
    }
    
    return {
        getCartDetails,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        generateWAMessage,
        sendToWhatsApp,
        renderCartHTML,
        renderCheckoutForm,
        WA_NUMBER
    };
})();