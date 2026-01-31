/**
 * 안전지대(SafeZone) Landing Page JavaScript
 * Handles modal interactions and form submission
 */

document.addEventListener('DOMContentLoaded', function () {
    // Elements
    const ctaButton = document.getElementById('ctaButton');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const emailForm = document.getElementById('emailForm');
    const successOverlay = document.getElementById('successOverlay');
    const successClose = document.getElementById('successClose');
    const birthYearSelect = document.getElementById('birthYear');

    // Populate birth year dropdown (1950-2010)
    if (birthYearSelect) {
        const currentYear = new Date().getFullYear();
        for (let year = 2010; year >= 1950; year--) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year + '년';
            birthYearSelect.appendChild(option);
        }
    }

    // All CTA buttons (including the one in hero)
    const allCtaButtons = document.querySelectorAll('a.cta-button[href="#pricing"], button#ctaButton');

    // Open modal when CTA button is clicked
    if (ctaButton) {
        ctaButton.addEventListener('click', function (e) {
            e.preventDefault();
            openModal();

            // Track CTA click event
            trackEvent('cta_click', { location: 'pricing_section' });
        });
    }

    // Hero CTA scroll to pricing then open modal
    document.querySelectorAll('a.cta-button[href="#pricing"]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();

            // Scroll to pricing section
            const pricingSection = document.getElementById('pricing');
            if (pricingSection) {
                pricingSection.scrollIntoView({ behavior: 'smooth' });
            }

            // Open modal after a short delay
            setTimeout(function () {
                openModal();
            }, 800);

            // Track CTA click event
            trackEvent('cta_click', { location: 'hero_section' });
        });
    });

    // Close modal
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    // Close modal when clicking overlay
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function (e) {
            if (e.target === modalOverlay) {
                closeModal();
            }
        });
    }

    // Handle form submission
    if (emailForm) {
        emailForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const name = document.getElementById('name').value;
            const gender = document.getElementById('gender').value;
            const birthYear = document.getElementById('birthYear').value;

            // Track form submission
            trackEvent('form_submit', { email: email, gender: gender, birthYear: birthYear });

            // For demo purposes, show success modal directly
            // In production, submit to Formspree or your backend
            submitForm(email, name, gender, birthYear);
        });
    }

    // Close success modal
    if (successClose) {
        successClose.addEventListener('click', function () {
            successOverlay.classList.remove('active');
        });
    }

    // Close modals with Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            closeModal();
            if (successOverlay) {
                successOverlay.classList.remove('active');
            }
        }
    });

    // Functions
    function openModal() {
        if (modalOverlay) {
            modalOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';

            // Track modal view
            trackEvent('form_view');

            // Focus on email input
            setTimeout(function () {
                const emailInput = document.getElementById('email');
                if (emailInput) {
                    emailInput.focus();
                }
            }, 300);
        }
    }

    function closeModal() {
        if (modalOverlay) {
            modalOverlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    async function submitForm(email, name, gender, birthYear) {
        const formData = new FormData();
        formData.append('email', email);
        formData.append('name', name);
        formData.append('gender', gender);
        formData.append('birthYear', birthYear);
        formData.append('timestamp', new Date().toISOString());
        formData.append('source', 'landing_page');

        try {
            // Replace YOUR_FORM_ID with actual Formspree form ID
            // const response = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
            //     method: 'POST',
            //     body: formData,
            //     headers: {
            //         'Accept': 'application/json'
            //     }
            // });

            // if (response.ok) {
            //     showSuccess();
            // } else {
            //     throw new Error('Form submission failed');
            // }

            // For demo: directly show success
            showSuccess();

        } catch (error) {
            console.error('Form submission error:', error);
            alert('죄송합니다. 잠시 후 다시 시도해주세요.');
        }
    }

    function showSuccess() {
        closeModal();
        if (successOverlay) {
            successOverlay.classList.add('active');
        }
    }

    // Analytics tracking helper
    function trackEvent(eventName, params = {}) {
        // Google Analytics 4
        if (typeof gtag !== 'undefined') {
            gtag('event', eventName, params);
        }

        // Console log for debugging
        console.log('Event tracked:', eventName, params);
    }

    // Scroll depth tracking
    let scrollDepths = { 25: false, 50: false, 75: false, 100: false };

    window.addEventListener('scroll', function () {
        const scrollPercent = Math.round(
            (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100
        );

        [25, 50, 75, 100].forEach(function (depth) {
            if (scrollPercent >= depth && !scrollDepths[depth]) {
                scrollDepths[depth] = true;
                trackEvent('scroll_depth', { depth: depth });
            }
        });
    });

    // Track page view on load
    trackEvent('page_view', { page: 'landing' });
});
