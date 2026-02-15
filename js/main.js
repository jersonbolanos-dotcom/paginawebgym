/**
 * IRONFIT GYM - LANDING PAGE
 * JavaScript Principal - Optimizado para Producción
 * Versión: 2.0.0
 */

(function() {
    'use strict';

    // ============================================
    // CONFIGURACIÓN
    // ============================================
    const CONFIG = {
        selectors: {
            navbar: '#navbar',
            hamburger: '#hamburger',
            mobileMenu: '#mobile-menu',
            navLinks: '.nav-link, .nav-mobile-link',
            lightbox: '#lightbox',
            lightboxImage: '#lightboxImage',
            lightboxCaption: '#lightboxCaption',
            galleryLinks: '.gallery-link',
            toast: '#toast',
            toastMessage: '#toastMessage',
            revealElements: '[data-reveal]'
        },
        classes: {
            active: 'active',
            scrolled: 'scrolled',
            revealed: 'revealed',
            loading: 'loading'
        },
        scroll: {
            offset: 80,
            throttle: 16
        }
    };

    // ============================================
    // UTILIDADES
    // ============================================
    const utils = {
        /**
         * Throttle para limitar la frecuencia de ejecución
         */
        throttle: function(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        /**
         * Debounce para retrasar la ejecución
         */
        debounce: function(func, wait) {
            let timeout;
            return function(...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
            };
        },

        /**
         * Scroll suave a un elemento
         */
        scrollTo: function(target, offset = CONFIG.scroll.offset) {
            const element = typeof target === 'string' ? document.querySelector(target) : target;
            if (!element) return;
            
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    // ============================================
    // NAVBAR
    // ============================================
    const navbar = {
        element: null,
        hamburger: null,
        mobileMenu: null,
        isOpen: false,

        init: function() {
            this.element = document.querySelector(CONFIG.selectors.navbar);
            this.hamburger = document.querySelector(CONFIG.selectors.hamburger);
            this.mobileMenu = document.querySelector(CONFIG.selectors.mobileMenu);
            
            if (!this.element) return;
            
            this.bindEvents();
            this.handleScroll();
        },

        bindEvents: function() {
            // Scroll handler
            window.addEventListener('scroll', utils.throttle(() => {
                this.handleScroll();
            }, CONFIG.scroll.throttle));

            // Hamburger click
            if (this.hamburger) {
                this.hamburger.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.toggleMobileMenu();
                });
            }

            // Cerrar al hacer click fuera
            document.addEventListener('click', (e) => {
                if (this.isOpen && !this.mobileMenu.contains(e.target) && !this.hamburger.contains(e.target)) {
                    this.closeMobileMenu();
                }
            });

            // Cerrar con Escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.closeMobileMenu();
                }
            });
        },

        handleScroll: function() {
            if (window.scrollY > 50) {
                this.element.classList.add(CONFIG.classes.scrolled);
            } else {
                this.element.classList.remove(CONFIG.classes.scrolled);
            }
        },

        toggleMobileMenu: function() {
            this.isOpen ? this.closeMobileMenu() : this.openMobileMenu();
        },

        openMobileMenu: function() {
            this.isOpen = true;
            this.hamburger.classList.add(CONFIG.classes.active);
            this.hamburger.setAttribute('aria-expanded', 'true');
            this.mobileMenu.classList.add(CONFIG.classes.active);
            this.mobileMenu.removeAttribute('hidden');
            document.body.style.overflow = 'hidden';
        },

        closeMobileMenu: function() {
            this.isOpen = false;
            this.hamburger.classList.remove(CONFIG.classes.active);
            this.hamburger.setAttribute('aria-expanded', 'false');
            this.mobileMenu.classList.remove(CONFIG.classes.active);
            setTimeout(() => {
                this.mobileMenu.setAttribute('hidden', '');
            }, 300);
            document.body.style.overflow = '';
        }
    };

    // ============================================
    // NAVEGACIÓN SUAVE
    // ============================================
    const smoothNavigation = {
        init: function() {
            const links = document.querySelectorAll(CONFIG.selectors.navLinks);
            
            links.forEach(link => {
                link.addEventListener('click', (e) => {
                    const href = link.getAttribute('href');
                    
                    if (href && href.startsWith('#')) {
                        e.preventDefault();
                        const target = document.querySelector(href);
                        
                        if (target) {
                            if (navbar.isOpen) {
                                navbar.closeMobileMenu();
                            }
                            
                            utils.scrollTo(target);
                            this.updateActiveLink(link);
                        }
                    }
                });
            });
        },

        updateActiveLink: function(activeLink) {
            document.querySelectorAll(CONFIG.selectors.navLinks).forEach(link => {
                link.classList.remove(CONFIG.classes.active);
            });
            activeLink.classList.add(CONFIG.classes.active);
        }
    };

    // ============================================
    // LIGHTBOX
    // ============================================
    const lightbox = {
        element: null,
        image: null,
        caption: null,
        galleryLinks: null,
        currentIndex: 0,
        images: [],

        init: function() {
            this.element = document.querySelector(CONFIG.selectors.lightbox);
            this.image = document.querySelector(CONFIG.selectors.lightboxImage);
            this.caption = document.querySelector(CONFIG.selectors.lightboxCaption);
            this.galleryLinks = document.querySelectorAll(CONFIG.selectors.galleryLinks);
            
            if (!this.element || !this.galleryLinks.length) return;
            
            // Recopilar imágenes
            this.images = Array.from(this.galleryLinks).map(link => ({
                src: link.getAttribute('href'),
                caption: link.getAttribute('data-title') || ''
            }));
            
            this.bindEvents();
        },

        bindEvents: function() {
            // Abrir lightbox
            this.galleryLinks.forEach((link, index) => {
                link.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.open(index);
                });
            });

            // Cerrar
            const closeBtn = this.element.querySelector('.lightbox-close');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.close());
            }

            // Navegación
            const prevBtn = this.element.querySelector('.lightbox-prev');
            const nextBtn = this.element.querySelector('.lightbox-next');
            
            if (prevBtn) prevBtn.addEventListener('click', () => this.prev());
            if (nextBtn) nextBtn.addEventListener('click', () => this.next());

            // Cerrar al hacer click en el fondo
            this.element.addEventListener('click', (e) => {
                if (e.target === this.element) {
                    this.close();
                }
            });

            // Teclado
            document.addEventListener('keydown', (e) => {
                if (!this.element.classList.contains(CONFIG.classes.active)) return;
                
                switch(e.key) {
                    case 'Escape':
                        this.close();
                        break;
                    case 'ArrowLeft':
                        this.prev();
                        break;
                    case 'ArrowRight':
                        this.next();
                        break;
                }
            });

            // Swipe en móvil
            let touchStartX = 0;
            let touchEndX = 0;
            
            this.element.addEventListener('touchstart', (e) => {
                touchStartX = e.changedTouches[0].screenX;
            }, { passive: true });
            
            this.element.addEventListener('touchend', (e) => {
                touchEndX = e.changedTouches[0].screenX;
                this.handleSwipe(touchStartX, touchEndX);
            }, { passive: true });
        },

        open: function(index) {
            this.currentIndex = index;
            this.updateImage();
            this.element.classList.add(CONFIG.classes.active);
            this.element.removeAttribute('hidden');
            document.body.style.overflow = 'hidden';
        },

        close: function() {
            this.element.classList.remove(CONFIG.classes.active);
            setTimeout(() => {
                this.element.setAttribute('hidden', '');
            }, 300);
            document.body.style.overflow = '';
        },

        prev: function() {
            this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
            this.updateImage();
        },

        next: function() {
            this.currentIndex = (this.currentIndex + 1) % this.images.length;
            this.updateImage();
        },

        updateImage: function() {
            const currentImage = this.images[this.currentIndex];
            this.image.src = currentImage.src;
            this.image.alt = currentImage.caption;
            this.caption.textContent = currentImage.caption;
        },

        handleSwipe: function(startX, endX) {
            const diff = startX - endX;
            if (Math.abs(diff) > 50) {
                diff > 0 ? this.next() : this.prev();
            }
        }
    };

    // ============================================
    // ANIMACIONES AL SCROLL (REVEAL)
    // ============================================
    const scrollReveal = {
        elements: null,
        observer: null,

        init: function() {
            this.elements = document.querySelectorAll(CONFIG.selectors.revealElements);
            
            if (!this.elements.length) return;
            
            // Usar IntersectionObserver si está disponible
            if ('IntersectionObserver' in window) {
                this.initObserver();
            } else {
                // Fallback para navegadores antiguos
                this.initFallback();
            }
        },

        initObserver: function() {
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add(CONFIG.classes.revealed);
                        this.observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });

            this.elements.forEach(element => {
                this.observer.observe(element);
            });
        },

        initFallback: function() {
            const checkElements = () => {
                const windowHeight = window.innerHeight;
                const triggerOffset = windowHeight * 0.85;

                this.elements.forEach(element => {
                    const elementTop = element.getBoundingClientRect().top;
                    
                    if (elementTop < triggerOffset) {
                        element.classList.add(CONFIG.classes.revealed);
                    }
                });
            };

            checkElements();
            window.addEventListener('scroll', utils.throttle(checkElements, 100));
        }
    };

    // ============================================
    // CONTADOR DE URGENCIA (TIMER)
    // ============================================
    const urgencyTimer = {
        endDate: null,
        elements: {},

        init: function() {
            // Fecha de finalización: 3 días desde ahora
            this.endDate = new Date();
            this.endDate.setDate(this.endDate.getDate() + 3);
            
            this.elements = {
                days: document.getElementById('timer-days'),
                hours: document.getElementById('timer-hours'),
                minutes: document.getElementById('timer-minutes'),
                seconds: document.getElementById('timer-seconds')
            };
            
            if (!this.elements.days) return;
            
            this.update();
            setInterval(() => this.update(), 1000);
        },

        update: function() {
            const now = new Date().getTime();
            const distance = this.endDate - now;
            
            if (distance < 0) {
                this.endDate = new Date();
                this.endDate.setDate(this.endDate.getDate() + 3);
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);
            
            if (this.elements.days) this.elements.days.textContent = String(days).padStart(2, '0');
            if (this.elements.hours) this.elements.hours.textContent = String(hours).padStart(2, '0');
            if (this.elements.minutes) this.elements.minutes.textContent = String(minutes).padStart(2, '0');
            if (this.elements.seconds) this.elements.seconds.textContent = String(seconds).padStart(2, '0');
        }
    };

    // ============================================
    // TOAST NOTIFICATIONS
    // ============================================
    const toast = {
        element: null,
        message: null,
        timeout: null,

        init: function() {
            this.element = document.querySelector(CONFIG.selectors.toast);
            this.message = document.querySelector(CONFIG.selectors.toastMessage);
        },

        show: function(text, duration = 4000) {
            if (!this.element || !this.message) return;
            
            if (this.timeout) {
                clearTimeout(this.timeout);
            }
            
            this.message.textContent = text;
            this.element.classList.add(CONFIG.classes.active);
            this.element.removeAttribute('hidden');
            
            this.timeout = setTimeout(() => {
                this.hide();
            }, duration);
        },

        hide: function() {
            this.element.classList.remove(CONFIG.classes.active);
            setTimeout(() => {
                this.element.setAttribute('hidden', '');
            }, 300);
        }
    };

    // ============================================
    // INICIALIZACIÓN
    // ============================================
    function init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initApp);
        } else {
            initApp();
        }
    }

    function initApp() {
        navbar.init();
        smoothNavigation.init();
        lightbox.init();
        scrollReveal.init();
        urgencyTimer.init();
        toast.init();
        
        console.log('💪 IronFit Gym - Landing Page cargada correctamente');
    }

    // Iniciar
    init();

})();
