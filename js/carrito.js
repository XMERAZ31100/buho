// carrito.js - Carrito de Compras para Cervecería El Búho Sabio

class Carrito {
    constructor() {
        this.items = JSON.parse(localStorage.getItem('carrito')) || [];
        this.total = 0;
        this.init();
    }

    init() {
        this.renderCartCount();
        this.attachEventListeners();
        this.renderCart();
        this.renderProducts(); // Cargar productos desde localStorage
    }

    // Obtener productos activos desde localStorage
    getProducts() {
        const stored = localStorage.getItem('cerveceria_productos');
        if (stored) {
            return JSON.parse(stored).filter(p => p.activo);
        }
        return [];
    }

    // Renderizar productos en la tienda
    renderProducts() {
        const products = this.getProducts();
        const beerGrid = document.querySelector('.beer-grid');
        
        if (!beerGrid) return;

        beerGrid.innerHTML = products.map(product => `
            <div class="beer-card" data-id="${product.id}" data-name="${product.nombre}" 
                 data-price="${product.precio}" data-stock="${product.stock}">
                <div class="beer-image">
                    <img src="${product.imagen || 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop&crop=center'}" 
                         alt="${product.nombre}" 
                         onerror="this.src='https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop&crop=center'">
                </div>
                <div class="beer-info">
                    <h3>${product.nombre}</h3>
                    <p class="beer-style">${product.estilo}</p>
                    <p class="beer-desc">${product.descripcion}</p>
                    <div class="beer-details">
                        <span class="price">$${product.precio}</span>
                        <span class="stock ${product.stock < 5 ? 'low-stock' : ''}">Disponible: ${product.stock}</span>
                    </div>
                    <div class="beer-actions">
                        <button class="btn-primary add-to-cart" ${product.stock <= 0 ? 'disabled' : ''}>
                            ${product.stock <= 0 ? '⛔ Agotado' : '🛒 Añadir al Carrito'}
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Re-attach event listeners
        this.attachProductEventListeners();
    }

    attachEventListeners() {
        // Botones para añadir al carrito
        this.attachProductEventListeners();

        // Toggle del carrito
        document.getElementById('cart-toggle').addEventListener('click', () => {
            this.toggleCart();
        });

        // Cerrar carrito
        document.getElementById('cart-close').addEventListener('click', () => {
            this.toggleCart();
        });

        // Botón de checkout
        document.getElementById('checkout-btn').addEventListener('click', () => {
            this.checkout();
        });

        // Cerrar carrito al hacer clic fuera
        document.addEventListener('click', (e) => {
            const cartSidebar = document.getElementById('cart-sidebar');
            const cartToggle = document.getElementById('cart-toggle');
            
            if (cartSidebar && cartSidebar.classList.contains('active') && 
                !cartSidebar.contains(e.target) && 
                !cartToggle.contains(e.target)) {
                this.toggleCart();
            }
        });
    }

    attachProductEventListeners() {
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', (e) => {
                const card = e.target.closest('.beer-card');
                if (card) {
                    this.addItem({
                        id: card.dataset.id,
                        name: card.dataset.name,
                        price: parseFloat(card.dataset.price),
                        stock: parseInt(card.dataset.stock)
                    });
                }
            });
        });
    }

    addItem(product) {
        // Verificar stock actual desde localStorage
        const currentProducts = this.getProducts();
        const currentProduct = currentProducts.find(p => p.id == product.id);
        
        if (!currentProduct || currentProduct.stock <= 0) {
            this.showNotification('❌ Producto agotado', 'error');
            this.renderProducts(); // Actualizar vista
            return;
        }

        // Verificar si el producto ya está en el carrito
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            if (existingItem.quantity < currentProduct.stock) {
                existingItem.quantity++;
                this.showNotification(`✅ ${product.name} - Cantidad aumentada a ${existingItem.quantity}`);
            } else {
                this.showNotification('❌ No hay suficiente stock disponible', 'error');
                return;
            }
        } else {
            if (currentProduct.stock > 0) {
                this.items.push({
                    ...product,
                    quantity: 1
                });
                this.showNotification(`✅ ${product.name} añadido al carrito`);
            } else {
                this.showNotification('❌ Producto agotado', 'error');
                return;
            }
        }

        this.saveToLocalStorage();
        this.renderCart();
        this.renderCartCount();
    }

    removeItem(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            this.showNotification(`🗑️ ${item.name} eliminado del carrito`);
        }
        
        this.items = this.items.filter(item => item.id !== productId);
        this.saveToLocalStorage();
        this.renderCart();
        this.renderCartCount();
    }

    updateQuantity(productId, newQuantity) {
        const item = this.items.find(item => item.id === productId);
        
        if (item) {
            // Verificar stock actual
            const currentProducts = this.getProducts();
            const currentProduct = currentProducts.find(p => p.id == productId);
            
            if (newQuantity <= 0) {
                this.removeItem(productId);
            } else if (newQuantity <= currentProduct.stock) {
                item.quantity = newQuantity;
                this.saveToLocalStorage();
                this.renderCart();
                this.renderCartCount();
                this.showNotification(`✅ ${item.name} - Cantidad actualizada a ${newQuantity}`);
            } else {
                this.showNotification('❌ No hay suficiente stock disponible', 'error');
            }
        }
    }

    calculateTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    renderCart() {
        const cartItems = document.querySelector('.cart-items');
        const totalPrice = document.getElementById('cart-total-price');
        
        if (!cartItems) return;

        if (this.items.length === 0) {
            cartItems.innerHTML = `
                <div class="empty-cart">
                    <span>🛒</span>
                    <p>Tu carrito está vacío</p>
                    <p>¡Agrega algunas cervezas!</p>
                </div>
            `;
            if (totalPrice) totalPrice.textContent = '$0.00';
            const checkoutBtn = document.getElementById('checkout-btn');
            if (checkoutBtn) checkoutBtn.disabled = true;
            return;
        }

        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) checkoutBtn.disabled = false;

        cartItems.innerHTML = this.items.map(item => {
            const subtotal = (item.price * item.quantity).toFixed(2);
            return `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>$${item.price} c/u</p>
                        <p class="cart-item-subtotal">Subtotal: $${subtotal}</p>
                    </div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn minus" data-id="${item.id}" title="Disminuir cantidad">-</button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}" title="Aumentar cantidad">+</button>
                        <button class="remove-btn" data-id="${item.id}" title="Eliminar producto">🗑️</button>
                    </div>
                </div>
            `;
        }).join('');

        // Actualizar eventos de los botones
        document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const item = this.items.find(item => item.id === id);
                if (item) this.updateQuantity(id, item.quantity - 1);
            });
        });

        document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const item = this.items.find(item => item.id === id);
                if (item) this.updateQuantity(id, item.quantity + 1);
            });
        });

        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.removeItem(id);
            });
        });

        if (totalPrice) {
            totalPrice.textContent = `$${this.calculateTotal().toFixed(2)}`;
        }
    }

    renderCartCount() {
        const countElement = document.getElementById('cart-count');
        if (countElement) {
            const count = this.items.reduce((total, item) => total + item.quantity, 0);
            countElement.textContent = count;
            
            // Animación del contador
            countElement.classList.add('pulse');
            setTimeout(() => {
                countElement.classList.remove('pulse');
            }, 300);
        }
    }

    toggleCart() {
        const cartSidebar = document.getElementById('cart-sidebar');
        if (cartSidebar) {
            cartSidebar.classList.toggle('active');
            
            if (cartSidebar.classList.contains('active')) {
                this.renderCart();
            }
        }
    }

    checkout() {
        if (this.items.length === 0) {
            this.showNotification('❌ Tu carrito está vacío', 'error');
            return;
        }

        // Simulación de proceso de checkout
        const total = this.calculateTotal();
        const itemCount = this.items.reduce((sum, item) => sum + item.quantity, 0);
        
        this.showNotification(`
            🎉 ¡Gracias por tu compra!
            
            ${itemCount} producto(s) - Total: $${total.toFixed(2)}
            
            📝 Nota: Esta es una simulación. 
            El pago real no se procesará.
            
            ¡Vuelve pronto!
        `, 'success', 6000);
        
        // Limpiar carrito después del checkout simulado
        this.items = [];
        this.saveToLocalStorage();
        this.renderCart();
        this.renderCartCount();
        this.toggleCart();
        
        // Actualizar productos para reflejar cambios de stock
        setTimeout(() => {
            this.renderProducts();
        }, 100);
    }

    saveToLocalStorage() {
        localStorage.setItem('carrito', JSON.stringify(this.items));
    }

    showNotification(message, type = 'success', duration = 3000) {
        // Crear notificación temporal
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ff4444' : type === 'success' ? '#4CAF50' : 'var(--color-primary)'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--border-radius);
            z-index: 1000;
            box-shadow: var(--shadow);
            max-width: 400px;
            white-space: pre-line;
            transform: translateX(400px);
            transition: transform 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        // Animación de entrada
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Auto-eliminar después del tiempo especificado
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, duration);
    }
}

// Inicializar el carrito cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    window.carrito = new Carrito();
});