import { toggleSidebar, closeBottomSheet } from './ui.js';

const VALID_VIEWS = ['home', 'projects', 'experience', 'skills', 'contact'];
let currentView = 'home';

export function getCurrentView() {
    return currentView;
}

export function switchTab(viewName, { updateHash = true, scrollTop = true } = {}) {
    const target = VALID_VIEWS.includes(viewName) ? viewName : 'home';
    currentView = target;

    // 1. Toggle view panels
    document.querySelectorAll('.view-panel').forEach((panel) => {
        const isMatch = panel.getAttribute('data-view') === target;
        panel.classList.toggle('is-active', isMatch);
    });

    // Lock home view to single-viewport non-scrolling canvas (Hairline Home UX)
    document.body.classList.toggle('view-home', target === 'home');

    // 2. Sync Desktop Pill Nav
    document.querySelectorAll('.desktop-nav-item').forEach((item) => {
        const isMatch = item.getAttribute('data-tab') === target;
        item.classList.toggle('text-white', isMatch);
        item.classList.toggle('font-bold', isMatch);
        item.classList.toggle('bg-white/15', isMatch);
        item.classList.toggle('text-white/80', !isMatch);
        item.classList.toggle('font-medium', !isMatch);

        const indicator = item.querySelector('.desktop-nav-indicator');
        if (indicator) {
            indicator.classList.toggle('opacity-100', isMatch);
            indicator.classList.toggle('scale-x-100', isMatch);
            indicator.classList.toggle('opacity-0', !isMatch);
            indicator.classList.toggle('scale-x-0', !isMatch);
        }
    });

    // 3. Sync Mobile Bottom Nav
    document.querySelectorAll('.mobile-nav-item').forEach((item) => {
        const isMatch = item.getAttribute('data-tab') === target;
        item.classList.toggle('text-[#211C18]', isMatch);
        item.classList.toggle('font-bold', isMatch);
        item.classList.toggle('text-[#8B8278]', !isMatch);
        item.classList.toggle('font-medium', !isMatch);

        const dot = item.querySelector('.nav-dot');
        if (dot) {
            dot.classList.toggle('bg-[#B8935E]', isMatch);
            dot.classList.toggle('bg-transparent', !isMatch);
        }
    });

    // 4. Sync Drawer active highlight
    document.querySelectorAll('.drawer-nav-link').forEach((item) => {
        const isMatch = item.getAttribute('data-tab') === target;
        item.classList.toggle('border-[#B8935E]', isMatch);
        item.classList.toggle('bg-[#F6EFE2]/60', isMatch);
    });

    // 5. Hide Desktop floating Hire button when already on Contact tab
    const desktopFab = document.getElementById('desktopFloatingContact');
    if (desktopFab) {
        desktopFab.classList.toggle('md:hidden', target === 'contact');
        desktopFab.classList.toggle('md:flex', target !== 'contact');
    }

    // 6. Update URL hash cleanly without jumping
    if (updateHash && window.location.hash !== `#${target}`) {
        history.pushState(null, '', `#${target}`);
    }

    // 7. Reset scroll cleanly
    if (scrollTop) {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }
}

export function openFromDrawer(viewName) {
    toggleSidebar(false);
    closeBottomSheet();
    switchTab(viewName);
}

export function initNavigation() {
    const initialHash = (window.location.hash || '').replace('#', '').trim();
    switchTab(VALID_VIEWS.includes(initialHash) ? initialHash : 'home', {
        updateHash: false,
        scrollTop: false,
    });

    window.addEventListener('hashchange', () => {
        const nextHash = (window.location.hash || '').replace('#', '').trim();
        switchTab(VALID_VIEWS.includes(nextHash) ? nextHash : 'home', {
            updateHash: false,
            scrollTop: true,
        });
    });
}
