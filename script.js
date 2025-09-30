// Enhanced JavaScript for Professional Auto Parts Distributor Website
// Optimized for mobile experience and performance

// Configuration and utilities
const CONFIG = {
    WHATSAPP_NUMBER: '5511921418161',
    ANIMATION_DURATION: 300,
    SCROLL_THRESHOLD: 100,
    MOBILE_BREAKPOINT: 768,
    DEBOUNCE_DELAY: 16 // ~60fps
};

// Utility functions
const utils = {
    // Check if device is mobile
    isMobile: () => window.innerWidth <= CONFIG.MOBILE_BREAKPOINT,
    
    // Debounce function for performance optimization
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle function for scroll events
    throttle: (func, limit) => {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Check if element is in viewport
    isInViewport: (element) => {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    },
    
    // Smooth scroll to element
    scrollToElement: (element, offset = 0) => {
        const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
        const targetPosition = element.offsetTop - headerHeight - offset;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    },
    
    // Create WhatsApp URL
    createWhatsAppURL: (message) => {
        const encodedMessage = encodeURIComponent(message);
        return `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodedMessage}`;
    }
};

// Performance monitoring
const performance = {
    init: () => {
        // Monitor page load performance
        window.addEventListener('load', () => {
            const loadTime = performance.now();
            console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
            
            // Report Core Web Vitals if available
            if ('web-vital' in window) {
                // This would integrate with actual web vitals library
                console.log('Web Vitals monitoring enabled');
            }
        });
    },
    
    // Optimize images for mobile
    optimizeImages: () => {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            // Add loading="lazy" if not present
            if (!img.hasAttribute('loading')) {
                img.setAttribute('loading', 'lazy');
            }
            
            // Add error handling
            img.addEventListener('error', function() {
                console.warn(`Failed to load image: ${this.src}`);
                this.style.display = 'none';
            });
        });
    }
};

// Animation system
const animations = {
    // Initialize entrance animations
    init: () => {
        if (utils.isMobile()) {
            // Reduce animations on mobile for better performance
            document.body.classList.add('mobile-optimized');
            return;
        }
        
        animations.setupIntersectionObserver();
        animations.setupScrollAnimations();
    },
    
    // Setup intersection observer for element animations
    setupIntersectionObserver: () => {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    // Unobserve after animation to improve performance
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe elements for animation
        const elementsToAnimate = document.querySelectorAll(
            '.guarantee, .model-card, .category-card, .hero-text, .hero-image'
        );
        
        elementsToAnimate.forEach(element => {
            element.classList.add('animate-ready');
            observer.observe(element);
        });
    },
    
    // Setup scroll-based animations
    setupScrollAnimations: () => {
        const handleScroll = utils.throttle(() => {
            const scrolled = window.pageYOffset;
            const hero = document.querySelector('.hero');
            
            if (hero && !utils.isMobile()) {
                // Parallax effect for hero section
                const rate = scrolled * -0.3;
                hero.style.transform = `translateY(${rate}px)`;
            }
            
            // Update header appearance on scroll
            const header = document.querySelector('.header');
            if (header) {
                if (scrolled > CONFIG.SCROLL_THRESHOLD) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }
            }
        }, CONFIG.DEBOUNCE_DELAY);
        
        window.addEventListener('scroll', handleScroll, { passive: true });
    },
    
    // Animate numbers (counter effect)
    animateNumber: (element, start, end, duration = 2000) => {
        const startTime = performance.now();
        
        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth animation
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(start + (end - start) * easeOutQuart);
            
            element.textContent = current.toLocaleString('pt-BR');
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        };
        
        requestAnimationFrame(updateNumber);
    }
};

// Modal system
const modal = {
    element: null,
    
    init: () => {
        modal.element = document.getElementById('quoteModal');
        if (!modal.element) return;
        
        modal.setupEventListeners();
        modal.setupAccessibility();
    },
    
    setupEventListeners: () => {
        const closeBtn = modal.element.querySelector('.close');
        
        // Close modal events
        closeBtn?.addEventListener('click', modal.close);
        
        // Close on outside click
        modal.element.addEventListener('click', (e) => {
            if (e.target === modal.element) {
                modal.close();
            }
        });
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.isOpen()) {
                modal.close();
            }
        });
    },
    
    setupAccessibility: () => {
        // Trap focus within modal when open
        modal.element.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                modal.trapFocus(e);
            }
        });
    },
    
    open: (itemName) => {
        if (!modal.element) return;
        
        const modalText = document.getElementById('modalText');
        const whatsappLink = document.getElementById('whatsappLink');
        
        // Update modal content
        if (modalText) {
            modalText.textContent = `Solicitar orçamento para: ${itemName}`;
        }
        
        if (whatsappLink) {
            const message = `Olá! Gostaria de solicitar um orçamento para: ${itemName}`;
            whatsappLink.href = utils.createWhatsAppURL(message);
        }
        
        // Show modal with animation
        modal.element.style.display = 'block';
        modal.element.setAttribute('aria-hidden', 'false');
        
        // Focus management
        const firstFocusable = modal.element.querySelector('button, a, input, textarea, select');
        if (firstFocusable) {
            firstFocusable.focus();
        }
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
        
        // Add animation class
        requestAnimationFrame(() => {
            modal.element.classList.add('modal-open');
        });
    },
    
    close: () => {
        if (!modal.element) return;
        
        modal.element.classList.remove('modal-open');
        modal.element.setAttribute('aria-hidden', 'true');
        
        // Restore body scroll
        document.body.style.overflow = '';
        
        // Hide modal after animation
        setTimeout(() => {
            modal.element.style.display = 'none';
        }, CONFIG.ANIMATION_DURATION);
    },
    
    isOpen: () => {
        return modal.element && modal.element.style.display === 'block';
    },
    
    trapFocus: (e) => {
        const focusableElements = modal.element.querySelectorAll(
            'button, a, input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                lastElement.focus();
                e.preventDefault();
            }
        } else {
            if (document.activeElement === lastElement) {
                firstElement.focus();
                e.preventDefault();
            }
        }
    }
};

// Navigation system
const navigation = {
    init: () => {
        navigation.setupSmoothScroll();
        navigation.setupActiveStates();
    },
    
    setupSmoothScroll: () => {
        const links = document.querySelectorAll('a[href^="#"]');
        
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                const targetId = link.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    utils.scrollToElement(targetElement);
                    
                    // Update URL without triggering scroll
                    if (history.pushState) {
                        history.pushState(null, null, targetId);
                    }
                }
            });
        });
    },
    
    setupActiveStates: () => {
        // Add active states for navigation items based on scroll position
        const sections = document.querySelectorAll('section[id]');
        
        if (sections.length === 0) return;
        
        const handleScroll = utils.throttle(() => {
            const scrollPosition = window.scrollY + 100;
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    // Update active navigation item if exists
                    const activeLink = document.querySelector(`a[href="#${sectionId}"]`);
                    if (activeLink) {
                        document.querySelectorAll('nav a').forEach(link => {
                            link.classList.remove('active');
                        });
                        activeLink.classList.add('active');
                    }
                }
            });
        }, 100);
        
        window.addEventListener('scroll', handleScroll, { passive: true });
    }
};

// Interactive elements
const interactions = {
    init: () => {
        interactions.setupButtonEffects();
        interactions.setupCardHovers();
        interactions.setupFormValidation();
    },
    
    setupButtonEffects: () => {
        const buttons = document.querySelectorAll('.cta-button, .quote-btn');
        
        buttons.forEach(button => {
            // Ripple effect
            button.addEventListener('click', function(e) {
                if (utils.isMobile()) return; // Skip on mobile for performance
                
                const ripple = document.createElement('span');
                const rect = this.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                ripple.classList.add('ripple');
                
                this.appendChild(ripple);
                
                setTimeout(() => {
                    ripple.remove();
                }, 600);
            });
            
            // Enhanced hover effects
            if (!utils.isMobile()) {
                button.addEventListener('mouseenter', function() {
                    this.style.transform = 'translateY(-2px) scale(1.02)';
                });
                
                button.addEventListener('mouseleave', function() {
                    this.style.transform = 'translateY(0) scale(1)';
                });
            }
        });
    },
    
    setupCardHovers: () => {
        if (utils.isMobile()) return; // Skip hover effects on mobile
        
        const cards = document.querySelectorAll('.model-card, .category-card, .guarantee');
        
        cards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-8px)';
                this.style.boxShadow = 'var(--shadow-xl)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = 'var(--shadow-md)';
            });
        });
    },
    
    setupFormValidation: () => {
        // Future form validation if forms are added
        const forms = document.querySelectorAll('form');
        
        forms.forEach(form => {
            form.addEventListener('submit', function(e) {
                if (!interactions.validateForm(this)) {
                    e.preventDefault();
                    interactions.showNotification('Por favor, preencha todos os campos obrigatórios.', 'error');
                }
            });
        });
    },
    
    validateForm: (form) => {
        const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!input.value.trim()) {
                input.classList.add('error');
                isValid = false;
            } else {
                input.classList.remove('error');
            }
        });
        
        return isValid;
    },
    
    showNotification: (message, type = 'success') => {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 20px;
            background: ${type === 'success' ? 'var(--success-color)' : 'var(--secondary-color)'};
            color: white;
            border-radius: var(--radius-lg);
            z-index: 3000;
            box-shadow: var(--shadow-lg);
            animation: slideInRight 0.3s ease;
            max-width: 300px;
            font-weight: 500;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 4000);
    }
};

// Mobile optimizations
const mobile = {
    init: () => {
        if (!utils.isMobile()) return;
        
        mobile.optimizeForTouch();
        mobile.handleOrientationChange();
        mobile.optimizeScrolling();
    },
    
    optimizeForTouch: () => {
        // Increase touch targets
        const touchTargets = document.querySelectorAll('button, a, input, textarea, select');
        touchTargets.forEach(target => {
            const computedStyle = window.getComputedStyle(target);
            const height = parseInt(computedStyle.height);
            
            if (height < 44) { // iOS recommended minimum
                target.style.minHeight = '44px';
                target.style.display = 'flex';
                target.style.alignItems = 'center';
                target.style.justifyContent = 'center';
            }
        });
        
        // Prevent zoom on input focus
        const inputs = document.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            if (input.type !== 'file') {
                input.style.fontSize = '16px'; // Prevents zoom on iOS
            }
        });
    },
    
    handleOrientationChange: () => {
        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                // Recalculate viewport dimensions
                const vh = window.innerHeight * 0.01;
                document.documentElement.style.setProperty('--vh', `${vh}px`);
                
                // Trigger resize event
                window.dispatchEvent(new Event('resize'));
            }, 100);
        });
    },
    
    optimizeScrolling: () => {
        // Improve scroll performance on mobile
        const scrollElements = document.querySelectorAll('.hero, .models, .parts-categories');
        scrollElements.forEach(element => {
            element.style.willChange = 'transform';
        });
        
        // Remove will-change after scroll ends
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                scrollElements.forEach(element => {
                    element.style.willChange = 'auto';
                });
            }, 150);
        }, { passive: true });
    }
};

// Analytics and tracking
const analytics = {
    init: () => {
        analytics.trackUserInteractions();
        analytics.trackPerformance();
    },
    
    trackUserInteractions: () => {
        // Track button clicks
        document.addEventListener('click', (e) => {
            const target = e.target.closest('button, a');
            if (target) {
                const action = target.textContent.trim();
                const category = target.classList.contains('cta-button') ? 'CTA' : 'Navigation';
                
                console.log(`User interaction: ${category} - ${action}`);
                
                // Here you would send to your analytics service
                // gtag('event', 'click', { event_category: category, event_label: action });
            }
        });
        
        // Track scroll depth
        let maxScroll = 0;
        window.addEventListener('scroll', utils.throttle(() => {
            const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                
                // Track milestone percentages
                if ([25, 50, 75, 90].includes(scrollPercent)) {
                    console.log(`Scroll depth: ${scrollPercent}%`);
                    // gtag('event', 'scroll', { event_category: 'Engagement', event_label: `${scrollPercent}%` });
                }
            }
        }, 1000), { passive: true });
    },
    
    trackPerformance: () => {
        // Track page load time
        window.addEventListener('load', () => {
            const loadTime = performance.now();
            console.log(`Page load time: ${loadTime.toFixed(2)}ms`);
            
            // Track largest contentful paint
            if ('PerformanceObserver' in window) {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    const lastEntry = entries[entries.length - 1];
                    console.log(`LCP: ${lastEntry.startTime.toFixed(2)}ms`);
                });
                observer.observe({ entryTypes: ['largest-contentful-paint'] });
            }
        });
    }
};

// Global function for modal (called from HTML)
function openQuoteModal(itemName) {
    modal.open(itemName);
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('Distribuidora Nacional - Site carregado com sucesso!');
    
    // Initialize all modules
    performance.init();
    animations.init();
    modal.init();
    navigation.init();
    interactions.init();
    mobile.init();
    analytics.init();
    
    // Optimize images
    performance.optimizeImages();
    
    // Set initial viewport height for mobile
    const vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
    
    // Animate statistics numbers
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const text = stat.textContent;
        const number = parseInt(text.replace(/\D/g, ''));
        if (number) {
            animations.animateNumber(stat, 0, number, 2000);
        }
    });
    
    // Show loading complete
    document.body.classList.add('loaded');
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden - pause animations, etc.
        console.log('Page hidden - optimizing performance');
    } else {
        // Page is visible - resume normal operation
        console.log('Page visible - resuming normal operation');
    }
});

// Handle connection changes
if ('connection' in navigator) {
    const connection = navigator.connection;
    
    const handleConnectionChange = () => {
        if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
            // Reduce functionality for slow connections
            document.body.classList.add('slow-connection');
            console.log('Slow connection detected - reducing animations');
        } else {
            document.body.classList.remove('slow-connection');
        }
    };
    
    connection.addEventListener('change', handleConnectionChange);
    handleConnectionChange(); // Initial check
}

// Service Worker registration for PWA capabilities (future enhancement)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered'))
        //     .catch(error => console.log('SW registration failed'));
    });
}

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        utils,
        animations,
        modal,
        navigation,
        interactions,
        mobile,
        analytics
    };
}
