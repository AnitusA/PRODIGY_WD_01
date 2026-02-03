/**
 * Feature Efficiency Optimization:
 * 1. Throttled scroll listener for visual style toggling.
 * 2. IntersectionObserver for section highlighting (avoids continuous calculation).
 */

const throttle = (func, limit) => {
    let inThrottle;
    return function () {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('section');
    const scrollThreshold = 50;

    // --- 1. Efficient Style Toggling (Throttled) ---
    const handleScroll = () => {
        if (window.scrollY > scrollThreshold) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    };

    window.addEventListener('scroll', throttle(handleScroll, 50));
    handleScroll(); // Initial check

    // --- 2. Highly Efficient Section Highlighting (IntersectionObserver) ---
    // This architectural pattern is superior to scroll listeners as it 
    // offloads intersection detection to the browser's optimized engine.
    const observerOptions = {
        root: null,
        rootMargin: '-20% 0px -70% 0px', // Trigger when section is in top-middle of view
        threshold: 0
    };

    const observerCallback = (entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');

                navItems.forEach(item => {
                    item.classList.remove('active');
                    item.removeAttribute('aria-current');

                    if (item.getAttribute('href') === `#${id}`) {
                        item.classList.add('active');
                        item.setAttribute('aria-current', 'page');
                    }
                });
            }
        });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    sections.forEach(section => observer.observe(section));

    // --- 3. Mobile menu + Theme toggle ---
    const mobileToggle = document.getElementById('mobile-toggle');
    const primaryMenu = document.getElementById('primary-menu');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
    const mobileThemeIcon = document.getElementById('mobile-theme-icon');

    // Mobile menu open/close
    if (mobileToggle && primaryMenu) {
        // initialize mobile icon
        const mobileIcon = mobileToggle.querySelector('.material-icons');
        if (mobileIcon) mobileIcon.textContent = 'menu';

        mobileToggle.addEventListener('click', () => {
            const isOpen = primaryMenu.classList.toggle('open');
            mobileToggle.setAttribute('aria-expanded', String(isOpen));
            if (mobileIcon) mobileIcon.textContent = isOpen ? 'close' : 'menu';
        });

        // Close mobile menu when a nav link is clicked
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                if (primaryMenu.classList.contains('open')) {
                    primaryMenu.classList.remove('open');
                    mobileToggle.setAttribute('aria-expanded', 'false');
                }
            });
        });

        // Close menu on Escape for accessibility
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && primaryMenu.classList.contains('open')) {
                primaryMenu.classList.remove('open');
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileToggle.focus();
            }
        });
    }

    // Theme toggle with localStorage persistence
    const applyTheme = (theme) => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            if (themeIcon) themeIcon.textContent = 'light_mode';
            if (mobileThemeIcon) mobileThemeIcon.textContent = 'light_mode';
            if (themeToggle) themeToggle.setAttribute('aria-pressed', 'true');
            if (mobileThemeToggle) mobileThemeToggle.setAttribute('aria-pressed', 'true');
        } else {
            document.documentElement.classList.remove('dark');
            if (themeIcon) themeIcon.textContent = 'dark_mode';
            if (mobileThemeIcon) mobileThemeIcon.textContent = 'dark_mode';
            if (themeToggle) themeToggle.setAttribute('aria-pressed', 'false');
            if (mobileThemeToggle) mobileThemeToggle.setAttribute('aria-pressed', 'false');
        }
    };

    const savedTheme = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const isDark = document.documentElement.classList.toggle('dark');
            const newTheme = isDark ? 'dark' : 'light';
            applyTheme(newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // Mobile menu theme toggle (keeps behavior in sync with header toggle)
    if (mobileThemeToggle) {
        mobileThemeToggle.addEventListener('click', () => {
            const isDark = document.documentElement.classList.toggle('dark');
            const newTheme = isDark ? 'dark' : 'light';
            applyTheme(newTheme);
            localStorage.setItem('theme', newTheme);
            // if mobile menu is open, keep focus on the toggle
            mobileThemeToggle.focus();
        });
    }
});
