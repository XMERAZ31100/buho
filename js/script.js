// Funcionalidades generales del sitio
document.addEventListener('DOMContentLoaded', function() {
    // Aviso de mayoría de edad
    const ageModal = document.getElementById('age-verification');
    const ageYes = document.getElementById('age-yes');
    const ageNo = document.getElementById('age-no');

    // Verificar si ya se aceptó la verificación de edad
    if (!localStorage.getItem('ageVerified')) {
        ageModal.style.display = 'flex';
        document.body.style.overflow = 'hidden'; // Prevenir scroll
    } else {
        ageModal.style.display = 'none';
    }

    ageYes.addEventListener('click', function() {
        localStorage.setItem('ageVerified', 'true');
        ageModal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restaurar scroll
        
        // Mostrar mensaje de bienvenida
        showWelcomeMessage();
    });

    ageNo.addEventListener('click', function() {
        alert('Debes ser mayor de edad para acceder a este sitio.');
        window.location.href = 'https://www.google.com';
    });

    function showWelcomeMessage() {
        const welcomeMsg = document.createElement('div');
        welcomeMsg.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: var(--color-primary);
            color: white;
            padding: 2rem;
            border-radius: var(--border-radius);
            z-index: 1001;
            text-align: center;
            box-shadow: var(--shadow);
        `;
        welcomeMsg.innerHTML = `
            <h3>¡Bienvenido a El Búho Sabio! 🦉</h3>
            <p>Disfruta de nuestra selección de cervezas artesanales</p>
        `;
        document.body.appendChild(welcomeMsg);
        
        setTimeout(() => {
            welcomeMsg.remove();
        }, 3000);
    }

    // Navegación suave
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const target = document.querySelector(targetId);
            
            if (target) {
                // Cerrar carrito si está abierto
                const cartSidebar = document.getElementById('cart-sidebar');
                if (cartSidebar.classList.contains('active')) {
                    window.carrito.toggleCart();
                }
                
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = target.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Formulario de contacto
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Mostrar estado de carga
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Enviando...';
            submitBtn.disabled = true;
            
            // Simulación de envío
            setTimeout(() => {
                const formData = new FormData(this);
                const name = formData.get('name');
                
                // Mostrar notificación de éxito
                if (window.carrito && window.carrito.showNotification) {
                    window.carrito.showNotification(`
                        ¡Gracias ${name}!
                        
                        Tu mensaje ha sido enviado correctamente.
                        Te contactaremos dentro de las próximas 24 horas.
                    `, 'success');
                } else {
                    alert(`¡Gracias ${name}! Tu mensaje ha sido enviado. Te contactaremos pronto.`);
                }
                
                // Restaurar botón
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
                
                // Limpiar formulario
                this.reset();
            }, 1500);
        });
    }

    // Efectos de scroll para header
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        const scrollY = window.scrollY;
        
        if (scrollY > 100) {
            header.style.backgroundColor = 'rgba(44, 24, 16, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            header.style.backgroundColor = 'var(--color-dark)';
            header.style.backdropFilter = 'none';
        }
        
        // Actualizar navegación activa
        updateActiveNavigation();
    });

    // Actualizar navegación activa basada en scroll
    function updateActiveNavigation() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav a[href^="#"]');
        
        let currentSection = '';
        const scrollPosition = window.scrollY + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }

    // Animaciones al hacer scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                // Añadir clase para animaciones CSS
                entry.target.classList.add('fade-in-up');
            }
        });
    }, observerOptions);

    // Observar elementos para animación
    document.querySelectorAll('.beer-card, .feature, .contact-info, .contact-form, .about-image').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // Newsletter subscription
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        const newsletterInput = newsletterForm.querySelector('input[type="email"]');
        const newsletterBtn = newsletterForm.querySelector('button');
        
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = newsletterInput.value;
            
            if (email && isValidEmail(email)) {
                // Simular suscripción
                newsletterInput.value = '';
                newsletterBtn.textContent = '¡Suscrito!';
                newsletterBtn.disabled = true;
                
                if (window.carrito && window.carrito.showNotification) {
                    window.carrito.showNotification('¡Gracias por suscribirte a nuestro newsletter!', 'success');
                } else {
                    alert('¡Gracias por suscribirte!');
                }
                
                setTimeout(() => {
                    newsletterBtn.textContent = 'Suscribir';
                    newsletterBtn.disabled = false;
                }, 3000);
            } else {
                if (window.carrito && window.carrito.showNotification) {
                    window.carrito.showNotification('Por favor, ingresa un email válido', 'error');
                } else {
                    alert('Por favor, ingresa un email válido');
                }
            }
        });
    }

    // Validación de email
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Preload de imágenes importantes
    function preloadImages() {
        const imageUrls = [
            'https://drive.google.com/thumbnail?id=1ho161YExXNlKujWpv6OTuJeEyX_X7Ekj&sz=w1000',
            'https://images.unsplash.com/photo-1505075106905-fb052892c116?w=1200&h=800&fit=crop',
            'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=400&h=300&fit=crop&crop=center',
            'https://images.unsplash.com/photo-1598986646518-9317ce0c5e04?w=400&h=300&fit=crop&crop=center',
            'https://images.unsplash.com/photo-1577532653515-e5c8e51d83da?w=400&h=300&fit=crop&crop=center',
            'https://images.unsplash.com/photo-1612528444291-ef8b30c8eb3a?w=400&h=300&fit=crop&crop=center'
        ];

        imageUrls.forEach(url => {
            const img = new Image();
            img.src = url;
        });
    }

    // Llamar preload después de que la página cargue
    window.addEventListener('load', preloadImages);

    // Manejar errores de imágenes
    document.querySelectorAll('img').forEach(img => {
        img.addEventListener('error', function() {
            this.style.display = 'none';
            const fallback = document.createElement('div');
            fallback.style.cssText = `
                width: 100%;
                height: 100%;
                background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-weight: bold;
            `;
            fallback.textContent = 'Imagen no disponible';
            this.parentNode.appendChild(fallback);
        });
    });
});
// script.js - Funcionalidades generales (tu código existente)
// ... todo tu código existente ...

// Al final del archivo, añade:
document.addEventListener('DOMContentLoaded', function() {
    // Tu código existente...
    
    // Los carritos se inicializan automáticamente en sus respectivos archivos
    // window.carrito y window.adminPanel se crean automáticamente
});