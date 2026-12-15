import { I18N } from './data.js';

let toastTimer = null;
let techHintFadeTimer = null;
let techHintHideTimer = null;
let isSimulatedFullscreen = false;

export function showTechHint(buttonEl, title, subtitle = '') {
    const tip = document.getElementById('heroTechTooltip');
    const card = document.getElementById('heroSliderCard');
    const titleEl = document.getElementById('heroTechTooltipTitle');
    const subEl = document.getElementById('heroTechTooltipSub');
    if (!tip || !card || !buttonEl || !titleEl) return;

    if (techHintFadeTimer) clearTimeout(techHintFadeTimer);
    if (techHintHideTimer) clearTimeout(techHintHideTimer);

    titleEl.textContent = title;
    if (subEl) {
        subEl.textContent = subtitle;
        subEl.classList.toggle('hidden', !subtitle);
    }

    // Position safely inside #heroSliderCard right above (or below if near top) the clicked bubble
    const cardRect = card.getBoundingClientRect();
    const btnRect = buttonEl.getBoundingClientRect();
    const rawLeft = (btnRect.left - cardRect.left) + (btnRect.width / 2);
    const clampedLeft = Math.max(104, Math.min(cardRect.width - 104, rawLeft));
    const aboveTop = (btnRect.top - cardRect.top) - 52;
    const topPos = aboveTop > 12 ? aboveTop : (btnRect.bottom - cardRect.top) + 10;

    tip.style.left = `${clampedLeft}px`;
    tip.style.top = `${topPos}px`;

    // Reset state -> show immediately -> start smooth gradual fade at 1.7s -> gone at 3.0s
    tip.classList.remove('hidden', 'is-fading', 'is-visible');
    void tip.offsetWidth;
    tip.classList.add('is-visible');

    techHintFadeTimer = setTimeout(() => {
        tip.classList.remove('is-visible');
        tip.classList.add('is-fading');
    }, 1700);

    techHintHideTimer = setTimeout(() => {
        tip.classList.remove('is-fading', 'is-visible');
        tip.classList.add('hidden');
    }, 3000);
}

export function getLang() {
    return document.documentElement.lang === 'ar' ? 'ar' : 'en';
}

export function t(key) {
    const lang = getLang();
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
}

// ============================================================
// 1. Toast Notification
// ============================================================
export function showToast(message) {
    const toast = document.getElementById('toastBanner');
    const textEl = document.getElementById('toastMessage');
    if (!toast || !textEl) return;

    textEl.textContent = message;
    toast.classList.remove('toast-hidden');
    toast.classList.add('toast-visible');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('toast-visible');
        toast.classList.add('toast-hidden');
    }, 2600);
}

// ============================================================
// 2. Clipboard Helper
// ============================================================
export async function copyToClipboard(value, toastKey) {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(value);
        } else {
            const temp = document.createElement('textarea');
            temp.value = value;
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
        }
        showToast(t(toastKey));
    } catch {
        showToast(value);
    }
}

// ============================================================
// 3. Togglable Fullscreen (Native API + Simulated Fallback)
// ============================================================
function isNativeFullscreenActive() {
    return Boolean(
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement
    );
}

export function syncFullscreenButtonState() {
    const btn = document.getElementById('fullscreenBtn');
    const icon = document.getElementById('fullscreenIcon');
    const active = isNativeFullscreenActive() || isSimulatedFullscreen;

    if (btn) {
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        const label = active ? t('btn_fullscreen_exit') : t('btn_fullscreen_enter');
        btn.setAttribute('title', label);
        btn.setAttribute('aria-label', label);
        btn.classList.toggle('bg-[#211C18]', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('bg-white', !active);
        btn.classList.toggle('text-[#211C18]', !active);
    }

    if (icon) {
        icon.classList.toggle('fa-compress', active);
        icon.classList.toggle('fa-expand', !active);
    }
}

export async function toggleFullscreen() {
    const docEl = document.documentElement;
    const currentlyActive = isNativeFullscreenActive() || isSimulatedFullscreen;

    if (currentlyActive) {
        try {
            if (isNativeFullscreenActive()) {
                if (document.exitFullscreen) {
                    await document.exitFullscreen();
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                }
            }
        } catch {
            // ignore exit error
        }
        isSimulatedFullscreen = false;
        document.body.classList.remove('simulated-fullscreen');
        syncFullscreenButtonState();
        showToast(t('toast_fullscreen_off'));
        return;
    }

    // Try native Fullscreen API first when enabled (with 250ms timeout for restricted webviews)
    let enteredNative = false;
    if (document.fullscreenEnabled !== false) {
        try {
            const fsPromise = docEl.requestFullscreen
                ? docEl.requestFullscreen()
                : (docEl.webkitRequestFullscreen ? Promise.resolve(docEl.webkitRequestFullscreen()) : null);

            if (fsPromise) {
                await Promise.race([
                    fsPromise,
                    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 250)),
                ]);
                enteredNative = isNativeFullscreenActive();
            }
        } catch {
            enteredNative = false;
        }
    }

    // Seamless simulated-fullscreen fallback when native fullscreen is unavailable/blocked
    if (!enteredNative) {
        isSimulatedFullscreen = true;
        document.body.classList.add('simulated-fullscreen');
    }

    syncFullscreenButtonState();
    showToast(t('toast_fullscreen_on'));
}

export function initFullscreenListeners() {
    document.addEventListener('fullscreenchange', syncFullscreenButtonState);
    document.addEventListener('webkitfullscreenchange', syncFullscreenButtonState);
    syncFullscreenButtonState();
}

// ============================================================
// 4. Sidebar Drawer (Hardware-Accelerated)
// ============================================================
export function toggleSidebar(open) {
    const drawer = document.getElementById('sidebarDrawer');
    const overlay = document.getElementById('sidebarOverlay');
    if (!drawer || !overlay) return;

    const shouldOpen = typeof open === 'boolean' ? open : !drawer.classList.contains('sidebar-open');

    if (shouldOpen) {
        closeBottomSheet();
        overlay.classList.remove('hidden');
        drawer.classList.remove('hidden');
        requestAnimationFrame(() => {
            overlay.classList.add('is-active');
            drawer.classList.add('sidebar-open');
        });
        document.body.style.overflow = 'hidden';
    } else {
        overlay.classList.remove('is-active');
        drawer.classList.remove('sidebar-open');
        document.body.style.overflow = '';
        setTimeout(() => {
            if (!drawer.classList.contains('sidebar-open')) {
                overlay.classList.add('hidden');
                drawer.classList.add('hidden');
            }
        }, 280);
    }
}

// ============================================================
// 5. Universal Bottom Sheet (Mobile Sheet <-> Desktop Floating Card)
// ============================================================
let sheetBackHandler = null;

export function handleSheetBack() {
    if (typeof sheetBackHandler === 'function') {
        const fn = sheetBackHandler;
        sheetBackHandler = null;
        fn();
    }
}

export function openBottomSheet({ title, subtitle = '', bodyHtml = '', footerHtml = '', onBack = null }) {
    const sheet = document.getElementById('bottomSheet');
    const overlay = document.getElementById('sheetOverlay');
    const titleEl = document.getElementById('sheetTitle');
    const subEl = document.getElementById('sheetSubtitle');
    const bodyEl = document.getElementById('sheetBody');
    const footerEl = document.getElementById('sheetFooter');
    const backBtn = document.getElementById('sheetBackBtn');

    if (!sheet || !overlay || !bodyEl) return;

    sheetBackHandler = typeof onBack === 'function' ? onBack : null;
    if (backBtn) {
        backBtn.classList.toggle('hidden', !sheetBackHandler);
        backBtn.classList.toggle('flex', Boolean(sheetBackHandler));
    }

    if (titleEl) titleEl.textContent = title || '';
    if (subEl) {
        subEl.textContent = subtitle || '';
        subEl.classList.toggle('hidden', !subtitle);
    }
    bodyEl.innerHTML = bodyHtml;
    bodyEl.scrollTop = 0;

    if (footerEl) {
        if (footerHtml) {
            footerEl.innerHTML = footerHtml;
            footerEl.classList.remove('hidden');
        } else {
            footerEl.innerHTML = '';
            footerEl.classList.add('hidden');
        }
    }

    overlay.classList.remove('hidden');
    sheet.classList.remove('hidden');
    requestAnimationFrame(() => {
        overlay.classList.add('is-active');
        sheet.classList.remove('is-closed');
        sheet.classList.add('is-open');
    });

    if (window.innerWidth < 768) {
        document.body.style.overflow = 'hidden';
    }
}

export function closeBottomSheet() {
    const sheet = document.getElementById('bottomSheet');
    const overlay = document.getElementById('sheetOverlay');
    if (!sheet || !overlay || !sheet.classList.contains('is-open')) return;

    overlay.classList.remove('is-active');
    sheet.classList.remove('is-open');
    sheet.classList.add('is-closed');
    document.body.style.overflow = '';

    setTimeout(() => {
        if (!sheet.classList.contains('is-open')) {
            overlay.classList.add('hidden');
            sheet.classList.add('hidden');
        }
    }, 320);
}

// ============================================================
// 6. Smart Auto-Hide Header on Scroll (Hairline Pattern)
// ============================================================
export function initSmartHeader() {
    let lastScrollY = window.scrollY || 0;
    let isHidden = false;
    let ticking = false;
    const hideThreshold = 80;
    const deltaThreshold = 6;

    function syncPlaceholder() {
        const placeholder = document.getElementById('headerPlaceholder');
        const header = document.getElementById('mainHeader');
        if (placeholder && header) {
            const h = header.offsetHeight;
            placeholder.style.height = `${h}px`;
            document.documentElement.style.setProperty('--header-visible-height', isHidden ? '0px' : `${h}px`);
        }
    }

    function onScroll() {
        const header = document.getElementById('mainHeader');
        if (!header) return;

        const currentY = Math.max(0, window.scrollY || 0);
        const delta = currentY - lastScrollY;

        if (currentY <= 16) {
            if (isHidden) {
                header.classList.remove('header-hidden');
                header.classList.add('header-visible');
                isHidden = false;
            }
            header.classList.remove('header-floating');
            syncPlaceholder();
            lastScrollY = currentY;
            return;
        }

        header.classList.add('header-floating');

        if (Math.abs(delta) < deltaThreshold) return;

        if (delta > 0 && currentY > hideThreshold && !isHidden) {
            header.classList.remove('header-visible');
            header.classList.add('header-hidden');
            isHidden = true;
            syncPlaceholder();
        } else if (delta < 0 && isHidden) {
            header.classList.remove('header-hidden');
            header.classList.add('header-visible');
            isHidden = false;
            syncPlaceholder();
        }

        lastScrollY = currentY;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                onScroll();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', syncPlaceholder, { passive: true });
    syncPlaceholder();
}

// Close overlays on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        toggleSidebar(false);
        closeBottomSheet();
    }
});
