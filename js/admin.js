// admin.js - Panel de Administración para Cervecería El Búho Sabio

class AdminPanel {
    constructor() {
        this.isLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
        this.products = this.loadProducts();
        this.init();
    }

    // Cargar productos desde localStorage
    loadProducts() {
        const stored = localStorage.getItem('cerveceria_productos');
        if (stored) {
            return JSON.parse(stored);
        } else {
            // Datos iniciales por defecto
            const initialProducts = [
                {
                    id: 1,
                    nombre: "Cerveza Clara",
                    estilo: "Lager Tradicional",
                    descripcion: "Una lager dorada y refrescante, con un equilibrio perfecto entre maltas y lúpulo. Suave y fácil de beber.",
                    precio: 180,
                    stock: 25,
                    imagen: "img/clara.jpg",
                    activo: true
                },
                {
                    id: 2,
                    nombre: "Cerveza Oscura",
                    estilo: "Stout Premiado",
                    descripcion: "Una stout robusta con notas de café, chocolate y un final cremoso. Galardonada en competencias internacionales.",
                    precio: 220,
                    stock: 18,
                    imagen: "img/oscura.jpg",
                    activo: true
                },
                {
                    id: 3,
                    nombre: "Cerveza Ámbar",
                    estilo: "Pale Ale Artesanal",
                    descripcion: "Una pale ale balanceada con carácter, notas cítricas y un amargor moderado. Perfecta para cualquier ocasión.",
                    precio: 200,
                    stock: 22,
                    imagen: "img/ambar.jpg",
                    activo: true
                },
                {
                    id: 4,
                    nombre: "Cerveza Cero",
                    estilo: "Sin Alcohol",
                    descripcion: "Para quienes no consumen alcohol pero no quieren renunciar al sabor. Refrescante y con cuerpo, 0% alcohol.",
                    precio: 160,
                    stock: 30,
                    imagen: "img/cero.jpg",
                    activo: true
                }
            ];
            this.saveProducts(initialProducts);
            return initialProducts;
        }
    }

    // Guardar productos en localStorage
    saveProducts(products) {
        localStorage.setItem('cerveceria_productos', JSON.stringify(products));
        this.products = products;
    }

    // Obtener siguiente ID disponible
    getNextId() {
        const maxId = this.products.reduce((max, product) => Math.max(max, product.id), 0);
        return maxId + 1;
    }

    // Inicializar el panel
    init() {
        this.checkAuth();
        this.attachEventListeners();
        this.renderAdminProducts();
        this.updateStats();
        
        if (this.isLoggedIn) {
            this.showAdminPanel();
        }
    }

    // Adjuntar event listeners
    attachEventListeners() {
        // Añadir botón de login admin
        this.addAdminLoginButton();

        // Eventos del formulario de productos
        document.getElementById('product-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProduct();
        });

        document.getElementById('cancel-edit').addEventListener('click', () => {
            this.hideForm();
        });

        document.getElementById('add-product-btn').addEventListener('click', () => {
            this.showForm();
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });

        // Búsqueda de productos
        document.getElementById('product-search').addEventListener('input', (e) => {
            this.filterProducts(e.target.value);
        });

        // Navegación suave para enlaces admin
        document.querySelectorAll('.nav a[href="#admin-panel"]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.isLoggedIn) {
                    document.getElementById('admin-panel').scrollIntoView({ 
                        behavior: 'smooth' 
                    });
                }
            });
        });
    }

    // Añadir botón de login al header
    addAdminLoginButton() {
        if (!document.getElementById('admin-login-btn')) {
            const cartIcon = document.querySelector('.cart-icon');
            const adminBtn = document.createElement('button');
            adminBtn.id = 'admin-login-btn';
            adminBtn.className = 'btn-secondary';
            adminBtn.style.marginRight = '1rem';
            adminBtn.textContent = '🔧 Admin';
            adminBtn.title = 'Acceso administrador';
            
            adminBtn.addEventListener('click', () => {
                this.showLoginModal();
            });
            
            cartIcon.parentNode.insertBefore(adminBtn, cartIcon);
        }
    }

    // Mostrar modal de login
    showLoginModal() {
        const loginModal = document.createElement('div');
        loginModal.className = 'login-modal';
        loginModal.innerHTML = `
            <div class="login-content">
                <div class="age-logo">
                    <span>🦉</span>
                    <h3>Acceso Administrador</h3>
                </div>
                <p>Ingresa la contraseña de administrador</p>
                <form id="login-form">
                    <div class="form-group">
                        <input type="password" id="admin-password" placeholder="Contraseña" required 
                               style="width: 100%; padding: 0.75rem; border: 2px solid #ddd; border-radius: var(--border-radius);">
                    </div>
                    <div class="age-buttons">
                        <button type="submit" class="btn-primary">Acceder</button>
                        <button type="button" id="cancel-login" class="btn-secondary">Cancelar</button>
                    </div>
                </form>
                <p style="margin-top: 1rem; font-size: 0.8rem; color: #666;">
                    Contraseña por defecto: "admin123"
                </p>
            </div>
        `;
        document.body.appendChild(loginModal);

        // Enfocar el campo de contraseña
        setTimeout(() => {
            document.getElementById('admin-password').focus();
        }, 100);

        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.authenticate();
        });

        document.getElementById('cancel-login').addEventListener('click', () => {
            loginModal.remove();
        });

        // Cerrar modal al hacer clic fuera
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                loginModal.remove();
            }
        });
    }

    // Autenticar usuario
    authenticate() {
        const password = document.getElementById('admin-password').value;
        // Contraseña por defecto - puedes cambiarla
        if (password === 'admin123') {
            localStorage.setItem('adminLoggedIn', 'true');
            this.isLoggedIn = true;
            this.showAdminPanel();
            document.querySelector('.login-modal').remove();
            this.showNotification('✅ Sesión iniciada correctamente');
        } else {
            this.showNotification('❌ Contraseña incorrecta', 'error');
            // Agitar el input para feedback visual
            const passwordInput = document.getElementById('admin-password');
            passwordInput.style.animation = 'shake 0.5s';
            setTimeout(() => {
                passwordInput.style.animation = '';
                passwordInput.focus();
                passwordInput.select();
            }, 500);
        }
    }

    // Cerrar sesión
    logout() {
        localStorage.setItem('adminLoggedIn', 'false');
        this.isLoggedIn = false;
        this.hideAdminPanel();
        this.showNotification('👋 Sesión cerrada correctamente');
    }

    // Mostrar panel de administración
    showAdminPanel() {
        document.getElementById('admin-panel').style.display = 'block';
        document.getElementById('admin-nav-item').style.display = 'list-item';
        document.getElementById('admin-login-btn').style.display = 'none';
        
        // Actualizar datos
        this.renderAdminProducts();
        this.updateStats();
    }

    // Ocultar panel de administración
    hideAdminPanel() {
        document.getElementById('admin-panel').style.display = 'none';
        document.getElementById('admin-nav-item').style.display = 'none';
        document.getElementById('admin-login-btn').style.display = 'block';
        this.hideForm();
    }

    // Mostrar formulario (nuevo o editar)
    showForm(product = null) {
        const formContainer = document.getElementById('product-form-container');
        const formTitle = document.getElementById('form-title');
        
        if (product) {
            // Modo edición
            formTitle.textContent = 'Editar Cerveza';
            this.populateForm(product);
        } else {
            // Modo nuevo
            formTitle.textContent = 'Añadir Nueva Cerveza';
            this.resetForm();
        }
        
        formContainer.style.display = 'block';
        formContainer.scrollIntoView({ behavior: 'smooth' });
        
        // Enfocar el primer campo
        setTimeout(() => {
            document.getElementById('product-name').focus();
        }, 300);
    }

    // Ocultar formulario
    hideForm() {
        document.getElementById('product-form-container').style.display = 'none';
        this.resetForm();
    }

    // Llenar formulario con datos del producto
    populateForm(product) {
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.nombre;
        document.getElementById('product-style').value = product.estilo;
        document.getElementById('product-description').value = product.descripcion;
        document.getElementById('product-price').value = product.precio;
        document.getElementById('product-stock').value = product.stock;
        document.getElementById('product-image').value = product.imagen || '';
        document.getElementById('product-active').checked = product.activo;
    }

    // Resetear formulario
    resetForm() {
        document.getElementById('product-form').reset();
        document.getElementById('product-id').value = '';
        document.getElementById('product-active').checked = true;
    }

    // Guardar producto (crear o actualizar)
    saveProduct() {
        const formData = {
            id: document.getElementById('product-id').value || this.getNextId(),
            nombre: document.getElementById('product-name').value.trim(),
            estilo: document.getElementById('product-style').value.trim(),
            descripcion: document.getElementById('product-description').value.trim(),
            precio: parseFloat(document.getElementById('product-price').value),
            stock: parseInt(document.getElementById('product-stock').value),
            imagen: document.getElementById('product-image').value.trim(),
            activo: document.getElementById('product-active').checked
        };

        // Validaciones básicas
        if (!formData.nombre || !formData.estilo || !formData.descripcion) {
            this.showNotification('❌ Por favor completa todos los campos obligatorios', 'error');
            return;
        }

        if (formData.precio <= 0 || formData.stock < 0) {
            this.showNotification('❌ Precio y stock deben ser valores válidos', 'error');
            return;
        }

        let products = [...this.products];
        const isEdit = !!document.getElementById('product-id').value;
        
        if (isEdit) {
            // Editar producto existente
            const index = products.findIndex(p => p.id == formData.id);
            if (index !== -1) {
                products[index] = formData;
                this.showNotification('✅ Producto actualizado correctamente');
            }
        } else {
            // Añadir nuevo producto
            products.push(formData);
            this.showNotification('✅ Producto añadido correctamente');
        }

        this.saveProducts(products);
        this.renderAdminProducts();
        this.updateStats();
        this.hideForm();

        // Actualizar la tienda principal
        if (window.carrito && window.carrito.renderProducts) {
            window.carrito.renderProducts();
        }
    }

    // Editar producto
    editProduct(id) {
        const product = this.products.find(p => p.id == id);
        if (product) {
            this.showForm(product);
        }
    }

    // Eliminar producto
    deleteProduct(id) {
        const product = this.products.find(p => p.id == id);
        if (product && confirm(`¿Estás seguro de que quieres eliminar "${product.nombre}"?`)) {
            const products = this.products.filter(p => p.id != id);
            this.saveProducts(products);
            this.renderAdminProducts();
            this.updateStats();
            this.showNotification('🗑️ Producto eliminado correctamente');

            // Actualizar la tienda principal
            if (window.carrito && window.carrito.renderProducts) {
                window.carrito.renderProducts();
            }
        }
    }

    // Activar/desactivar producto
    toggleProductStatus(id) {
        const products = [...this.products];
        const product = products.find(p => p.id == id);
        if (product) {
            product.activo = !product.activo;
            this.saveProducts(products);
            this.renderAdminProducts();
            this.updateStats();
            this.showNotification(`✅ Producto ${product.activo ? 'activado' : 'desactivado'} correctamente`);

            // Actualizar la tienda principal
            if (window.carrito && window.carrito.renderProducts) {
                window.carrito.renderProducts();
            }
        }
    }

    // Filtrar productos
    filterProducts(searchTerm) {
        const filtered = this.products.filter(product => 
            product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.estilo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.descripcion.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.renderAdminProducts(filtered);
    }

    // Renderizar productos en el panel admin
    renderAdminProducts(productsToRender = null) {
        const products = productsToRender || this.products;
        const container = document.getElementById('admin-products-grid');
        
        if (products.length === 0) {
            container.innerHTML = `
                <div class="empty-cart" style="grid-column: 1 / -1;">
                    <span>📦</span>
                    <p>No se encontraron productos</p>
                    <p>¡Prueba con otros términos de búsqueda!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = products.map(product => `
            <div class="admin-product-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                    <h4 style="margin: 0; flex: 1;">${product.nombre}</h4>
                    <span class="product-status ${product.activo ? 'status-active' : 'status-inactive'}">
                        ${product.activo ? 'Activo' : 'Inactivo'}
                    </span>
                </div>
                <p class="beer-style">${product.estilo}</p>
                <p style="color: #666; margin-bottom: 1rem; line-height: 1.4;">${product.descripcion}</p>
                <div class="beer-details">
                    <span class="price">$${product.precio}</span>
                    <span class="stock">Stock: ${product.stock}</span>
                </div>
                ${product.imagen ? `
                    <div style="margin: 1rem 0;">
                        <img src="${product.imagen}" alt="${product.nombre}" 
                             style="width: 100%; height: 120px; object-fit: cover; border-radius: var(--border-radius);"
                             onerror="this.style.display='none'">
                    </div>
                ` : ''}
                <div class="admin-product-actions">
                    <button class="btn-edit" onclick="adminPanel.editProduct(${product.id})">
                        ✏️ Editar
                    </button>
                    <button class="btn-toggle" onclick="adminPanel.toggleProductStatus(${product.id})">
                        ${product.activo ? '👁️ Ocultar' : '👁️ Mostrar'}
                    </button>
                    <button class="btn-delete" onclick="adminPanel.deleteProduct(${product.id})">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Actualizar estadísticas
    updateStats() {
        const totalProducts = this.products.length;
        const activeProducts = this.products.filter(p => p.activo).length;
        const lowStock = this.products.filter(p => p.stock < 10).length;
        const totalValue = this.products.reduce((sum, p) => sum + (p.precio * p.stock), 0);

        document.getElementById('total-products').textContent = totalProducts;
        document.getElementById('active-products').textContent = activeProducts;
        document.getElementById('low-stock').textContent = lowStock;
        document.getElementById('total-value').textContent = `$${totalValue.toLocaleString()}`;
    }

    // Mostrar notificación
    showNotification(message, type = 'success') {
        // Reutilizar la función de notificación del carrito si existe
        if (window.carrito && window.carrito.showNotification) {
            window.carrito.showNotification(message, type);
        } else {
            // Notificación simple si no existe el carrito
            const notification = document.createElement('div');
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: ${type === 'error' ? '#ff4444' : '#4CAF50'};
                color: white;
                padding: 1rem 1.5rem;
                border-radius: var(--border-radius);
                z-index: 1000;
                box-shadow: var(--shadow);
                max-width: 400px;
            `;
            notification.textContent = message;
            document.body.appendChild(notification);

            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 3000);
        }
    }

    // Verificar autenticación al cargar
    checkAuth() {
        if (this.isLoggedIn) {
            this.showAdminPanel();
        }
    }
}

// Animación de shake para inputs
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.adminPanel = new AdminPanel();
});