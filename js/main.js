/**
 * VerseLaunch HQ - Modern JavaScript
 * Clean, minimal interactions
 */

(function() {
    'use strict';

    // DOM Elements
    const nav = document.querySelector('.nav');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const contactForm = document.getElementById('contactForm');

    // Mobile Navigation
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close on link click
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.nav-container')) {
                navToggle.classList.remove('active');
                navLinks.classList.remove('active');
            }
        });
    }

    // Navbar scroll effect
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > 100) {
            nav.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
        } else {
            nav.style.boxShadow = 'none';
        }

        lastScroll = currentScroll;
    }, { passive: true });

    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const navHeight = nav.offsetHeight;
                const targetPos = target.getBoundingClientRect().top + window.pageYOffset - navHeight;

                window.scrollTo({
                    top: targetPos,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Contact Form
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData);

            // Validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!data.name || data.name.length < 2) {
                showToast('Please enter your full name.', 'error');
                return;
            }

            if (!emailRegex.test(data.email)) {
                showToast('Please enter a valid email address.', 'error');
                return;
            }

            if (!data.interest) {
                showToast('Please select what you\'re interested in.', 'error');
                return;
            }

            if (!data.message || data.message.length < 10) {
                showToast('Please enter a message (at least 10 characters).', 'error');
                return;
            }

            // Submit button state
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = 'Sending...';
            submitBtn.disabled = true;

            // Simulate API call (replace with actual endpoint)
            await new Promise(resolve => setTimeout(resolve, 1000));

            console.log('Form data:', data);
            showToast('Message sent! We\'ll get back to you soon.', 'success');
            contactForm.reset();

            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
    }

    // Toast notification
    function showToast(message, type = 'info') {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span>${message}</span>
            <button class="toast-close">&times;</button>
        `;

        // Styles
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            padding: '16px 20px',
            background: type === 'error' ? '#fef2f2' : type === 'success' ? '#f0fdf4' : '#f8fafc',
            color: type === 'error' ? '#991b1b' : type === 'success' ? '#166534' : '#1e293b',
            border: `1px solid ${type === 'error' ? '#fecaca' : type === 'success' ? '#bbf7d0' : '#e2e8f0'}`,
            borderRadius: '12px',
            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.9375rem',
            fontWeight: '500',
            zIndex: '9999',
            animation: 'slideIn 0.3s ease'
        });

        // Add animation keyframes
        if (!document.querySelector('#toast-styles')) {
            const style = document.createElement('style');
            style.id = 'toast-styles';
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
        }

        document.body.appendChild(toast);

        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        });

        // Auto close
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.animation = 'slideOut 0.3s ease forwards';
                setTimeout(() => toast.remove(), 300);
            }
        }, 5000);
    }

    // Intersection Observer for scroll animations
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            threshold: 0.05,
            rootMargin: '0px 0px 0px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Add animation class with fallback visibility
        const style = document.createElement('style');
        style.textContent = `
            .animate-on-scroll {
                opacity: 0;
                transform: translateY(20px);
                transition: opacity 0.6s ease, transform 0.6s ease;
            }
            .animate-on-scroll.animate-visible {
                opacity: 1;
                transform: translateY(0);
            }
            /* Fallback: show elements after 2s if animation doesn't trigger */
            @media (prefers-reduced-motion: reduce) {
                .animate-on-scroll {
                    opacity: 1;
                    transform: none;
                }
            }
        `;
        document.head.appendChild(style);

        // Observe elements with staggered delay (reset per section)
        const sections = ['.service-card', '.timeline-item', '.price-card', '.stat-card'];
        sections.forEach(selector => {
            document.querySelectorAll(selector).forEach((el, i) => {
                el.classList.add('animate-on-scroll');
                el.style.transitionDelay = `${i * 0.08}s`;
                observer.observe(el);
            });
        });

        // Fallback: make visible after 3 seconds if not already
        setTimeout(() => {
            document.querySelectorAll('.animate-on-scroll:not(.animate-visible)').forEach(el => {
                el.classList.add('animate-visible');
            });
        }, 3000);
    }

    // Prevent form resubmission
    if (window.history.replaceState) {
        window.history.replaceState(null, null, window.location.href);
    }

})();
