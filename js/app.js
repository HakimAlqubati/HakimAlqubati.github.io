import { I18N } from './data.js';
import {
    t,
    showToast,
    showTechHint,
    toggleFullscreen,
    initFullscreenListeners,
    syncFullscreenButtonState,
    toggleSidebar,
    closeBottomSheet,
    handleSheetBack,
    initSmartHeader,
} from './ui.js';
import { switchTab, goBack, openFromDrawer, initNavigation } from './navigation.js';
import {
    renderAllDynamicViews,
    renderProjects,
    openProjectSheet,
    openContactSheet,
    openProfileSheet,
    openSkillsEntry,
    openSkillsSheet,
    openSystemsEntry,
    openSystemsSheet,
    setHeroSlide,
    nextHeroSlide,
    prevHeroSlide,
    initHeroSliderTouch,
    restartHeroSliderAutoplay,
    handleInquirySubmit,
    scrollToExperience,
    copyEmail,
    copyPhone,
} from './views.js';

function applyLanguage(lang, { notify = false } = {}) {
    const safeLang = lang === 'ar' ? 'ar' : 'en';
    const dict = I18N[safeLang];

    document.documentElement.lang = safeLang;
    document.documentElement.dir = safeLang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('lang-ar', safeLang === 'ar');
    document.title = dict.page_title;

    // Update all static text keys
    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key] !== undefined) {
            el.textContent = dict[key];
        }
    });

    // Update placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key] !== undefined) {
            el.setAttribute('placeholder', dict[key]);
        }
    });

    // Update language toggle label
    const langBtnLabel = document.getElementById('langToggleText');
    if (langBtnLabel) {
        langBtnLabel.textContent = safeLang === 'ar' ? 'EN' : 'ع';
    }
    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
        langBtn.setAttribute('title', dict.btn_lang_label);
        langBtn.setAttribute('aria-label', dict.btn_lang_label);
    }

    // Update chevron direction icons
    document.querySelectorAll('[data-dir-chevron]').forEach((el) => {
        el.textContent = safeLang === 'ar' ? '‹' : '›';
    });

    // Re-render dynamic lists & sync fullscreen button label
    renderAllDynamicViews();
    syncFullscreenButtonState();

    try {
        localStorage.setItem('hakim_lang', safeLang);
    } catch {
        // ignore storage restrictions
    }

    if (notify) {
        showToast(t('toast_lang_switched'));
    }
}

function toggleLanguage() {
    const next = document.documentElement.lang === 'ar' ? 'en' : 'ar';
    applyLanguage(next, { notify: true });
}

// Expose clean global API for declarative HTML handlers
window.HakimApp = {
    switchTab,
    goBack,
    openFromDrawer,
    toggleSidebar,
    toggleFullscreen,
    toggleLanguage,
    closeBottomSheet,
    handleSheetBack,
    openProjectSheet,
    openContactSheet,
    openProfileSheet,
    openSkillsEntry,
    openSkillsSheet,
    openSystemsEntry,
    openSystemsSheet,
    showTechHint,
    setHeroSlide,
    nextHeroSlide,
    prevHeroSlide,
    filterProjects: renderProjects,
    handleInquirySubmit,
    scrollToExperience,
    copyEmail,
    copyPhone,
};

function bootstrap() {
    applyLanguage('en', { notify: false });
    initNavigation();
    initSmartHeader();
    initFullscreenListeners();
    initHeroSliderTouch();
    restartHeroSliderAutoplay();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
} else {
    bootstrap();
}
