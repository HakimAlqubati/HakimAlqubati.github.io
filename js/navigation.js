import { toggleSidebar, closeBottomSheet } from './ui.js';
import { syncExperienceScrollspy } from './views.js';

const VALID_VIEWS = ['home', 'projects', 'experience', 'skills', 'contact'];
let currentView = 'home';
const viewHistory = ['home'];

export function getCurrentView() {
    return currentView;
}

function syncHeaderBackButton(target) {
    const backBtn = document.getElementById('headerBackBtn');
    if (!backBtn) return;
    const showBack = target !== 'home';
    backBtn.classList.toggle('hidden', !showBack);
    backBtn.classList.toggle('inline-flex', showBack);
}

export function switchTab(viewName, { updateHash = true, scrollTop = true, recordHistory = true } = {}) {
    const target = VALID_VIEWS.includes(viewName) ? viewName : 'home';

    if (recordHistory && target !== currentView) {
        if (target === 'home') {
            viewHistory.length = 0;
            viewHistory.push('home');
        } else {
            if (viewHistory[viewHistory.length - 1] !== target) {
                viewHistory.push(target);
            }
        }
    }

    currentView = target;

    // 1. Toggle view panels
    document.querySelectorAll('.view-panel').forEach((panel) => {
        const isMatch = panel.getAttribute('data-view') === target;
        panel.classList.toggle('is-active', isMatch);
    });

    // Lock home view to single-viewport non-scrolling canvas
    document.body.classList.toggle('view-home', target === 'home');

    // Sync top-left Back button visibility
    syncHeaderBackButton(target);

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

    // 5. Hide Desktop floating Contact button when already on Contact tab
    const desktopFab = document.getElementById('desktopFloatingContact');
    if (desktopFab) {
        desktopFab.classList.toggle('md:hidden', target === 'contact');
        desktopFab.classList.toggle('md:flex', target !== 'contact');
    }

    // 5b. Show Floating Left Experience Year Rail ONLY on Experience tab (Desktop lg+)
    const expRail = document.getElementById('expYearFloatingRail');
    if (expRail) {
        expRail.classList.toggle('lg:flex', target === 'experience');
    }

    // 6. Update URL hash cleanly without jumping
    if (updateHash && window.location.hash !== `#${target}`) {
        history.pushState(null, '', `#${target}`);
    }

    // 6b. Track SPA virtual pageview in Google Analytics (GA4)
    if (recordHistory && typeof window.gtag === 'function') {
        window.gtag('event', 'page_view', {
            page_title: `${document.title} — ${target}`,
            page_path: `/#${target}`,
            page_location: window.location.href,
        });
    }

    // 7. Reset scroll cleanly
    if (scrollTop) {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }

    // 8. Sync Experience year scrollspy when entering Experience view
    if (target === 'experience') {
        requestAnimationFrame(() => syncExperienceScrollspy());
    }
}

export function goBack() {
    closeBottomSheet();
    toggleSidebar(false);

    if (viewHistory.length > 1) {
        viewHistory.pop();
        const previous = viewHistory[viewHistory.length - 1] || 'home';
        switchTab(previous, { updateHash: true, scrollTop: true, recordHistory: false });
    } else {
        switchTab('home', { updateHash: true, scrollTop: true, recordHistory: false });
    }
}

export function openFromDrawer(viewName) {
    toggleSidebar(false);
    closeBottomSheet();
    switchTab(viewName);
}

export function initNavigation() {
    const initialHash = (window.location.hash || '').replace('#', '').trim();
    const startView = VALID_VIEWS.includes(initialHash) ? initialHash : 'home';
    if (startView !== 'home') {
        viewHistory.push(startView);
    }
    switchTab(startView, {
        updateHash: false,
        scrollTop: false,
        recordHistory: false,
    });

    window.addEventListener('hashchange', () => {
        const nextHash = (window.location.hash || '').replace('#', '').trim();
        switchTab(VALID_VIEWS.includes(nextHash) ? nextHash : 'home', {
            updateHash: false,
            scrollTop: true,
            recordHistory: false,
        });
    });
}
