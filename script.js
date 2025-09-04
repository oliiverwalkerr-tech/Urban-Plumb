// Urban Plumb Website JavaScript
// Handles navigation, animations, form validation, and user interactions

document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeScrollEffects();
    initializeFormHandling();
    initializeCopyToClipboard();
    respectMotionPreferences();
});

// Navigation Functions
function initializeNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', toggleMobileMenu);
        
        // Close mobile menu when clicking nav links
        navMenu.addEventListener('click', function(e) {
            if (e.target.classList.contains('nav-link')) {
                closeMobileMenu();
            }
        });
        
        // Close mobile menu on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeMobileMenu();
            }
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.site-header') && navMenu.classList.contains('active')) {
                closeMobileMenu();
            }
        });
    }
    
    // Smooth scrolling for internal anchors
    document.addEventListener('click', function(e) {
        if (e.target.tagName === 'A') {
            const href = e.target.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetElement = document.querySelector(href);
                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        }
    });
}

function toggleMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    
    navToggle.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    document.body.style.overflow = !isExpanded ? 'hidden' : '';
}

function closeMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle && navMenu && navMenu.classList.contains('active')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Scroll Effects and Animations
function initializeScrollEffects() {
    // Add scroll observer for reveal animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);
    
    // Observe elements that should animate on scroll
    const revealElements = document.querySelectorAll('.feature-card, .service-card, .project-card');
    revealElements.forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
    
    // Header background on scroll
    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const header = document.querySelector('.site-header');
        
        if (scrollTop > 50) {
            header.style.backgroundColor = 'rgba(247, 250, 252, 0.98)';
            header.style.borderBottomColor = 'var(--neutral-300)';
        } else {
            header.style.backgroundColor = 'rgba(247, 250, 252, 0.95)';
            header.style.borderBottomColor = 'var(--neutral-200)';
        }
        
        lastScrollTop = scrollTop;
    });
}

// Form Handling and Validation
function initializeFormHandling() {
    const contactForm = document.getElementById('contactForm');
    const formSuccess = document.getElementById('formSuccess');
    
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmission);
        
        // Real-time validation
        const inputs = contactForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', validateField);
            input.addEventListener('input', clearFieldError);
        });
    }
}

function handleFormSubmission(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const isValid = validateForm(form);
    
    if (!isValid) {
        return;
    }
    
    // Show loading state
    const submitButton = form.querySelector('.submit-button');
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Sending...';
    submitButton.disabled = true;
    
    // Simulate form submission (since no backend)
    setTimeout(() => {
        // Create mailto link as fallback
        const mailto = createMailtoLink(formData);
        
        // Try to open mailto, then show success
        try {
            window.location.href = mailto;
        } catch (error) {
            console.log('Mailto not available, showing success message');
        }
        
        // Show success message
        form.style.display = 'none';
        document.getElementById('formSuccess').style.display = 'block';
        
        // Reset form after delay
        setTimeout(() => {
            form.reset();
            form.style.display = 'block';
            document.getElementById('formSuccess').style.display = 'none';
            submitButton.textContent = originalText;
            submitButton.disabled = false;
        }, 5000);
        
    }, 1000);
}

function validateForm(form) {
    let isValid = true;
    const requiredFields = form.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });
    
    return isValid;
}

function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    // Remove existing error
    clearFieldError(e);
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        errorMessage = 'This field is required';
        isValid = false;
    }
    
    // Email validation
    if (field.type === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            errorMessage = 'Please enter a valid email address';
            isValid = false;
        }
    }
    
    // Phone validation (basic)
    if (field.type === 'tel' && value) {
        const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,}$/;
        if (!phoneRegex.test(value)) {
            errorMessage = 'Please enter a valid phone number';
            isValid = false;
        }
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    field.style.borderColor = 'var(--error-color)';
    
    // Remove existing error message
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Add error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.color = 'var(--error-color)';
    errorDiv.style.fontSize = '0.875rem';
    errorDiv.style.marginTop = 'var(--spacing-xs)';
    
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(e) {
    const field = e.target;
    field.style.borderColor = 'var(--neutral-300)';
    
    const errorMessage = field.parentNode.querySelector('.field-error');
    if (errorMessage) {
        errorMessage.remove();
    }
}

function createMailtoLink(formData) {
    const email = 'contact@urbanplumb.sg';
    const subject = 'Plumbing Service Inquiry';
    
    let body = 'Plumbing Service Request\n\n';
    body += `Name: ${formData.get('name')}\n`;
    body += `Email: ${formData.get('email')}\n`;
    body += `Phone: ${formData.get('phone') || 'Not provided'}\n`;
    body += `Service Type: ${formData.get('serviceType')}\n`;
    body += `Preferred Time: ${formData.get('preferredTime') || 'Not specified'}\n\n`;
    body += `Message:\n${formData.get('message')}`;
    
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Copy to Clipboard Functionality
function initializeCopyToClipboard() {
    const copyButton = document.querySelector('.copy-email');
    
    if (copyButton) {
        copyButton.addEventListener('click', async function() {
            try {
                await navigator.clipboard.writeText('contact@urbanplumb.sg');
                
                // Visual feedback
                const originalText = this.textContent;
                this.textContent = 'Copied!';
                this.style.backgroundColor = 'var(--success-color)';
                this.style.color = 'white';
                this.style.borderColor = 'var(--success-color)';
                
                setTimeout(() => {
                    this.textContent = originalText;
                    this.style.backgroundColor = '';
                    this.style.color = '';
                    this.style.borderColor = '';
                }, 2000);
                
            } catch (err) {
                // Fallback for browsers without clipboard API
                fallbackCopyToClipboard('contact@urbanplumb.sg');
                
                this.textContent = 'Copy';
                setTimeout(() => {
                    this.textContent = 'Copy';
                }, 2000);
            }
        });
    }
}

function fallbackCopyToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
    } catch (err) {
        console.error('Fallback copy failed', err);
    }
    
    document.body.removeChild(textArea);
}

// Motion Preferences
function respectMotionPreferences() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    function setMotionPreference() {
        if (prefersReducedMotion.matches) {
            document.documentElement.classList.add('reduce-motion');
            
            // Disable heavy animations
            const styleSheet = document.createElement('style');
            styleSheet.textContent = `
                .reduce-motion *,
                .reduce-motion *::before,
                .reduce-motion *::after {
                    animation-duration: 0.01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: 0.01ms !important;
                }
                
                .reduce-motion {
                    scroll-behavior: auto !important;
                }
            `;
            document.head.appendChild(styleSheet);
        }
    }
    
    setMotionPreference();
    prefersReducedMotion.addEventListener('change', setMotionPreference);
}

// Keyboard Navigation Enhancement
document.addEventListener('keydown', function(e) {
    // Enhanced tab navigation for cards
    if (e.key === 'Tab') {
        const focusableElements = document.querySelectorAll(
            'a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        focusableElements.forEach((el, index) => {
            if (document.activeElement === el) {
                el.classList.add('keyboard-focus');
                setTimeout(() => {
                    el.classList.remove('keyboard-focus');
                }, 150);
            }
        });
    }
});

// Form Enhancement - Progressive Enhancement
function enhanceFormInputs() {
    const inputs = document.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        // Add floating label effect
        if (input.type !== 'submit' && input.type !== 'button') {
            input.addEventListener('focus', function() {
                this.parentNode.classList.add('focused');
            });
            
            input.addEventListener('blur', function() {
                if (!this.value) {
                    this.parentNode.classList.remove('focused');
                }
            });
            
            // Check if already has value on page load
            if (input.value) {
                input.parentNode.classList.add('focused');
            }
        }
    });
}

// Initialize enhanced inputs when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceFormInputs);
} else {
    enhanceFormInputs();
}

// Service Worker Registration (for offline capability - optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // Service worker would be implemented for production PWA features
        console.log('Urban Plumb website loaded successfully');
    });
}

// Accessibility enhancements
function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'visually-hidden';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}

// Performance optimization - lazy loading for animations
function isInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('Script error:', e.error);
    // In production, this could send errors to a logging service
});

// Network status awareness
window.addEventListener('online', function() {
    announceToScreenReader('Connection restored');
});

window.addEventListener('offline', function() {
    announceToScreenReader('Connection lost. Some features may not work.');
});