        let cart = [];
        const ALIAS_MERCADO_PAGO = "Bartolito07";

        const cartSidebar = document.getElementById('cart-sidebar');
        const cartOverlay = document.getElementById('cart-overlay');
        const cartItemsContainer = document.getElementById('cart-items');
        const cartTotalPrice = document.getElementById('cart-total-price');
        const goToCheckoutBtn = document.getElementById('go-to-checkout');
        const cartCountNav = document.getElementById('cart-count-nav');

        const checkoutModal = document.getElementById('checkout-modal');
        const modalTotalAmount = document.getElementById('modal-total-amount');
        const paymentForm = document.getElementById('payment-form');

        function formatCurrency(value) {
            const numeroEntero = Math.round(value);
            return '$' + numeroEntero.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        }

        document.querySelectorAll('.toggle-cart').forEach(btn => {
            btn.addEventListener('click', () => {
                cartSidebar.classList.add('open');
                cartOverlay.classList.add('open');
            });
        });

        if (document.querySelector('.close-cart')) {
            document.querySelector('.close-cart').addEventListener('click', closeCart);
        }

        cartOverlay.addEventListener('click', () => {
            closeCart();
            closeModal();
        });

        function closeCart() {
            cartSidebar.classList.remove('open');
            cartOverlay.classList.remove('open');
        }

        document.querySelectorAll('.btn-add-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const button = e.currentTarget;
                const card = button.closest('.product-card');
                const id = card.getAttribute('data-id');
                const name = card.getAttribute('data-name');
                let price = parseFloat(card.getAttribute('data-price'));

                if (price < 100) {
                    price = price * 1000;
                }

                addToCart(id, name, price);

                // Limpiamos temporizador previo si el usuario hace clic varias veces seguidas
                if (button.dataset.resetTimer) {
                    clearTimeout(Number(button.dataset.resetTimer));
                }

                button.classList.add('is-added');
                button.innerHTML = `
                    <span>¡Tejido al carrito!</span>
                `;

                const timerId = setTimeout(() => {
                    button.classList.remove('is-added');
                    button.textContent = "Agregar al carrito";
                }, 1100);

                button.dataset.resetTimer = String(timerId);
            });
        });

        function addToCart(id, name, price) {
            const activeProduct = cart.find(item => item.id === id);
            if (activeProduct) {
                activeProduct.quantity += 1;
            } else {
                cart.push({ id, name, price, quantity: 1 });
            }
            updateCartUI();
        }

        function changeQuantity(id, change) {
            const activeProduct = cart.find(item => item.id === id);
            if (!activeProduct) return;

            activeProduct.quantity += change;
            if (activeProduct.quantity <= 0) {
                cart = cart.filter(item => item.id !== id);
            }
            updateCartUI();
        }

        function updateCartUI() {
            cartItemsContainer.innerHTML = '';

            if (cart.length === 0) {
                cartItemsContainer.innerHTML = '<p class="empty-message">Tu carrito está vacío.</p>';
                goToCheckoutBtn.disabled = true;
            } else {
                goToCheckoutBtn.disabled = false;

                cart.forEach(item => {
                    const row = document.createElement('div');
                    row.classList.add('cart-item');
                    row.innerHTML = `
                        <div>
                            <h4>${item.name}</h4>
                            <span style="color:var(--primary); font-weight:600;">${formatCurrency(item.price * item.quantity)}</span>
                        </div>
                        <div class="cart-item-actions">
                            <button onclick="changeQuantity('${item.id}', -1)">-</button>
                            <span>${item.quantity}</span>
                            <button onclick="changeQuantity('${item.id}', 1)">+</button>
                        </div>
                    `;
                    cartItemsContainer.appendChild(row);
                });
            }

            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

            cartCountNav.innerText = totalItems;
            cartTotalPrice.innerText = formatCurrency(totalPrice);
        }

        goToCheckoutBtn.addEventListener('click', () => {
            const totalText = cartTotalPrice.innerText;
            modalTotalAmount.innerText = totalText;
            closeCart(); 
            checkoutModal.classList.add('open'); 
            cartOverlay.classList.add('open');
        });

        if (document.querySelector('.close-modal')) {
            document.querySelector('.close-modal').addEventListener('click', closeModal);
        }

        function closeModal() {
            checkoutModal.classList.remove('open');
            cartOverlay.classList.remove('open');
        }

        if (paymentForm) {
            paymentForm.addEventListener('submit', (e) => {
                e.preventDefault(); 

                const submitBtn = paymentForm.querySelector('.btn-pay');
                if (submitBtn && submitBtn.disabled) return;

                const TELEFONO_TIENDA = "5491167878640"; 
                const nombreCliente = document.getElementById('client-name').value;
                const direccionCliente = document.getElementById('client-address').value;
                const totalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

                let listaProductosText = "";
                cart.forEach(item => {
                    listaProductosText += `- ${item.quantity}x ${item.name} (${formatCurrency(item.price * item.quantity)})\n`;
                });

                const mensajeWhatsApp = `¡Hola Lana & Mimo! 🧶\n\n` +
                                        `Quiero encargar los siguientes amigurumis:\n` +
                                        `${listaProductosText}\n` +
                                        `*Total:* ${formatCurrency(totalValue)}\n\n` +
                                        `*Datos de entrega:*\n` +
                                        `• Nombre: ${nombreCliente}\n` +
                                        `• Dirección: ${direccionCliente}\n\n` +
                                        `Aguardo confirmación para transferir al alias. ¡Gracias!`;

                const mensajeCodificado = encodeURIComponent(mensajeWhatsApp);
                const whatsappUrl = `https://wa.me/${TELEFONO_TIENDA}?text=${mensajeCodificado}`;

                // Fase 1: Bloqueamos el botón y disparamos el llenado de la barra (0ms -> 1120ms)
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.classList.remove('is-done');
                    submitBtn.classList.add('is-loading');
                }

                // Fase 2: Barra completa a la derecha -> aparece el ovillo de lana en el medio (1120ms)
                setTimeout(() => {
                    if (submitBtn) {
                        submitBtn.classList.remove('is-loading');
                        submitBtn.classList.add('is-done');
                    }
                }, 1120);

                // Fase 3: Limpiamos carrito, cerramos modal, restauramos botón y abrimos WhatsApp (~1950ms)
                setTimeout(() => {
                    cart = [];
                    updateCartUI();
                    closeModal();
                    paymentForm.reset();

                    if (submitBtn) {
                        submitBtn.classList.remove('is-loading', 'is-done');
                        submitBtn.disabled = false;
                    }

                    window.open(whatsappUrl, '_blank');
                }, 1950);
            });
        }

        const themeToggleBtn = document.getElementById('theme-toggle');
        const SVG_LUNA = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
        const SVG_SOL = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;

        if (themeToggleBtn) {
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme) {
                document.documentElement.setAttribute('data-theme', savedTheme);
                themeToggleBtn.innerHTML = savedTheme === 'dark' ? SVG_SOL : SVG_LUNA;
            }

            themeToggleBtn.addEventListener('click', () => {
                const currentTheme = document.documentElement.getAttribute('data-theme');
                let newTheme = currentTheme !== 'dark' ? 'dark' : 'light';
                document.documentElement.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
                themeToggleBtn.innerHTML = newTheme === 'dark' ? SVG_SOL : SVG_LUNA;
            });
        }

        
// =========================================================
// PAGINADOR AUTOMÁTICO (6 PRODUCTOS POR PÁGINA)
// =========================================================
const ITEMS_PER_PAGE = 6;
const allProductCards = Array.from(document.querySelectorAll('.products-grid .product-card'));
const paginationContainer = document.getElementById('pagination');
const productsSection = document.getElementById('productos');
let currentPage = 1;

function renderPage(page, shouldScroll = false) {
    const totalPages = Math.max(1, Math.ceil(allProductCards.length / ITEMS_PER_PAGE));
    currentPage = Math.min(Math.max(1, page), totalPages);

    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const end = start + ITEMS_PER_PAGE;

    allProductCards.forEach((card, index) => {
        card.style.display = (index >= start && index < end) ? 'flex' : 'none';
    });

    renderPaginationButtons(totalPages);

    if (shouldScroll && productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function renderPaginationButtons(totalPages) {
    if (!paginationContainer) return;
    paginationContainer.innerHTML = '';

    // Flecha anterior (aparece sola cuando hay más de 6 muñecos)
    if (totalPages > 1) {
        const prevBtn = document.createElement('button');
        prevBtn.className = 'page-btn';
        prevBtn.innerHTML = '&lsaquo;';
        prevBtn.setAttribute('aria-label', 'Página anterior');
        prevBtn.disabled = currentPage === 1;
        prevBtn.addEventListener('click', () => renderPage(currentPage - 1, true));
        paginationContainer.appendChild(prevBtn);
    }

    // Botones numerados (1, 2, 3...)
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button');
        btn.className = 'page-btn' + (i === currentPage ? ' active' : '');
        btn.textContent = i;
        btn.setAttribute('aria-label', `Página ${i}`);
        btn.addEventListener('click', () => {
            if (i !== currentPage) renderPage(i, true);
        });
        paginationContainer.appendChild(btn);
    }

    // Flecha siguiente (aparece sola cuando hay más de 6 muñecos)
    if (totalPages > 1) {
        const nextBtn = document.createElement('button');
        nextBtn.className = 'page-btn';
        nextBtn.innerHTML = '&rsaquo;';
        nextBtn.setAttribute('aria-label', 'Página siguiente');
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.addEventListener('click', () => renderPage(currentPage + 1, true));
        paginationContainer.appendChild(nextBtn);
    }
}

// Arranca mostrando los primeros 6 al cargar la web
if (allProductCards.length > 0) {
    renderPage(1, false);
}

// =========================================================
// ANIMACIÓN TEMPORAL DE TARJETAS EN CELULAR Y TABLET
// =========================================================
const isTouchDevice = !window.matchMedia('(hover: hover)').matches;

if (isTouchDevice) {
    document.querySelectorAll('.product-card').forEach(card => {
        let touchTimer;

        card.addEventListener('click', (e) => {
            // Si tocó el botón de "Agregar al carrito", no activa la animación de la tarjeta
            if (e.target.closest('.btn-add-cart')) return;

            // Saca la animación de cualquier otra tarjeta que hubiera quedado abierta
            document.querySelectorAll('.product-card.is-touched').forEach(otherCard => {
                if (otherCard !== card) otherCard.classList.remove('is-touched');
            });

            card.classList.add('is-touched');

            clearTimeout(touchTimer);
            touchTimer = setTimeout(() => {
                card.classList.remove('is-touched');
            }, 2000); // 2000 = 2 segundos antes de volver a su lugar
        });
    });
}