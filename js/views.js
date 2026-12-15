import { CONTACT_INFO, PROJECTS, EXPERIENCES, SKILL_GROUPS } from './data.js';
import { getLang, t, openBottomSheet, closeBottomSheet, showToast, copyToClipboard } from './ui.js';

let activeProjectFilter = 'all';
let currentHeroSlide = 0;
let heroSliderTimer = null;
let heroTouchStartX = 0;

// ============================================================
// Transparent Lightweight Vector SVG Emblem Renderer
// ============================================================
function renderBrandEmblem(proj, size = 'md') {
    const dims = size === 'sm'
        ? 'w-14 h-12 rounded-xl px-1.5 py-1 bg-[#FAF8F5] border border-[#E8E1D5]'
        : 'w-full h-24 sm:h-28 px-4';

    return `
        <div class="${dims} flex items-center justify-center shrink-0">
            <img src="${proj.logo}" alt="${proj.title.en}" loading="lazy" decoding="async"
                 class="max-h-full max-w-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105">
        </div>
    `;
}

// ============================================================
// Clean Editorial SVG Project Showcase (Systems Tab & Detail Sheet)
// ============================================================
function renderProjectVisual(proj) {
    return `
        <div class="relative h-44 sm:h-48 rounded-2xl overflow-hidden bg-gradient-to-br from-[#FAF8F5] via-[#F5F1EA] to-[#EFE8DC] border border-[#E8E1D5] flex flex-col justify-between p-4">
            <!-- Top Row: Company & Year -->
            <div class="relative z-10 flex items-center justify-between gap-2 text-[11px]">
                <span class="px-2.5 py-1 rounded-full bg-white text-[#4A433C] font-semibold border border-[#E8E1D5] shadow-2xs">
                    ${proj.company}
                </span>
                <span class="font-mono-code text-[#6E655D] px-2 py-0.5 rounded-md bg-white/80 border border-[#E8E1D5]">
                    ${proj.year}
                </span>
            </div>

            <!-- Centered Transparent Vector SVG Logo (Zero Box Background) -->
            <div class="relative z-10 flex items-center justify-center my-auto py-1">
                ${renderBrandEmblem(proj, 'md')}
            </div>

            <!-- Subtle Bottom Hairline -->
            <div class="relative z-10 h-px w-full bg-gradient-to-r from-transparent via-[#D8CEBE] to-transparent"></div>
        </div>
    `;
}

function renderProjectCard(proj, lang) {
    const arrowIcon = lang === 'ar' ? 'fa-arrow-left' : 'fa-arrow-right';
    return `
        <article class="editorial-card editorial-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 group cursor-pointer"
                 onclick="window.HakimApp.openProjectSheet('${proj.id}')">
            <div class="space-y-4">
                ${renderProjectVisual(proj)}
                <div class="space-y-2">
                    <div class="flex items-center justify-between gap-2 text-xs">
                        <span class="px-2.5 py-0.5 rounded-full bg-[#F6EFE2] text-[#8F6D3B] font-semibold border border-[#E6D5B8]">
                            ${proj.badge[lang]}
                        </span>
                        <span class="text-[#6E655D] font-medium">${proj.role[lang]}</span>
                    </div>
                    <h3 class="text-lg font-bold text-[#211C18] group-hover:text-[#8F6D3B] transition-colors leading-snug">
                        ${proj.title[lang]}
                    </h3>
                    <p class="text-sm text-[#4A433C] leading-relaxed">
                        ${proj.summary[lang]}
                    </p>
                </div>
            </div>

            <div class="pt-3 border-t border-[#EAE4DC] flex items-center justify-between gap-3">
                <div class="flex flex-wrap gap-1.5">
                    ${proj.stack.slice(0, 3).map((item) => `
                        <span class="text-[11px] font-mono-code px-2 py-0.5 rounded-md bg-[#F5F1EA] text-[#4A433C] border border-[#E8E1D5]">
                            ${item}
                        </span>
                    `).join('')}
                </div>
                <div class="flex items-center gap-3 shrink-0">
                    ${proj.liveUrl ? `
                        <a href="${proj.liveUrl}"
                           target="_blank"
                           rel="noopener noreferrer"
                           onclick="event.stopPropagation()"
                           class="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#F6EFE2] hover:bg-[#B8935E] text-[#8F6D3B] hover:text-white border border-[#E6D5B8] transition">
                            <span>${t('visit_website')}</span>
                            <i class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                        </a>
                    ` : `
                        <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8F6D3B]">
                            <span>${t('project_inspect')}</span>
                            <i class="fa-solid ${arrowIcon} text-[11px]"></i>
                        </span>
                    `}
                </div>
            </div>
        </article>
    `;
}

// ============================================================
// Full-Bleed Portrait Hero: Bottom (Mobile) / Left-Half (Desktop) Text Slider
// ============================================================
const HERO_TEXT_SLIDES = [
    {
        eyebrow: 'EXPERIENCE · SINCE 2019',
        title: '6+ Years',
        subtitle: 'Since 2019 · Production backend engineering & architecture.',
    },
    {
        eyebrow: 'ENTERPRISE PLATFORMS',
        title: 'ERP & SaaS',
        subtitle: 'Multi-Tenant · Scalable B2B & enterprise platforms.',
    },
    {
        eyebrow: 'CORE ECOSYSTEM',
        title: 'Laravel',
        subtitle: 'FilamentPHP · Modular backends & secure REST APIs.',
    },
    {
        eyebrow: 'DATA ARCHITECTURE',
        title: 'SQL & Schema',
        subtitle: 'Normalized · High-integrity relational database design.',
    },
];

function getTotalHeroSlides() {
    return HERO_TEXT_SLIDES.length;
}

export function renderHeroSlider() {
    const content = document.getElementById('heroTextSlideContent');
    const indicators = document.getElementById('heroSlideIndicators');
    if (!content || !indicators) return;

    const total = getTotalHeroSlides();
    currentHeroSlide = ((currentHeroSlide % total) + total) % total;
    const slide = HERO_TEXT_SLIDES[currentHeroSlide];

    content.innerHTML = `
        <div class="hero-text-animate space-y-2 md:space-y-3">
            <!-- Eyebrow Pill: Hidden on Mobile, Visible on Desktop Only -->
            <div class="hidden md:inline-block px-3.5 py-1 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[#F6EFE2] text-xs font-semibold tracking-[0.14em] uppercase">
                ${slide.eyebrow}
            </div>
            <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-none drop-shadow-sm">
                ${slide.title}
            </h1>
            <p class="text-xs sm:text-sm md:text-base text-white/85 font-medium leading-snug min-h-[2.5rem] sm:min-h-[2.75rem] md:min-h-[3rem] line-clamp-2 max-w-md">
                ${slide.subtitle}
            </p>
        </div>
    `;

    indicators.innerHTML = Array.from({ length: total }, (_, idx) => {
        const active = idx === currentHeroSlide;
        return `
            <button type="button"
                    onclick="window.HakimApp.setHeroSlide(${idx})"
                    aria-label="Slide ${idx + 1}"
                    class="h-2 rounded-full transition-all duration-300 cursor-pointer ${active ? 'w-7 bg-[#B8935E]' : 'w-2 bg-white/60 hover:bg-white'}">
            </button>
        `;
    }).join('');
}

export function setHeroSlide(index) {
    currentHeroSlide = index;
    renderHeroSlider();
    restartHeroSliderAutoplay();
}

export function nextHeroSlide() {
    setHeroSlide(currentHeroSlide + 1);
}

export function prevHeroSlide() {
    setHeroSlide(currentHeroSlide - 1);
}

export function stopHeroSlider() {
    if (heroSliderTimer) {
        clearInterval(heroSliderTimer);
        heroSliderTimer = null;
    }
}

export function restartHeroSliderAutoplay() {
    stopHeroSlider();
    heroSliderTimer = setInterval(() => {
        const homePanel = document.querySelector('[data-view="home"]');
        if (homePanel && homePanel.classList.contains('is-active')) {
            currentHeroSlide = (currentHeroSlide + 1) % getTotalHeroSlides();
            renderHeroSlider();
        }
    }, 4500);
}

export function initHeroSliderTouch() {
    const card = document.getElementById('heroSliderCard');
    if (!card || card.dataset.touchBound) return;
    card.dataset.touchBound = '1';

    card.addEventListener('touchstart', (e) => {
        heroTouchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    card.addEventListener('touchend', (e) => {
        const diff = e.changedTouches[0].screenX - heroTouchStartX;
        if (Math.abs(diff) < 42) return;
        const isRtl = document.documentElement.dir === 'rtl';
        if ((diff < 0 && !isRtl) || (diff > 0 && isRtl)) {
            nextHeroSlide();
        } else {
            prevHeroSlide();
        }
    }, { passive: true });
}

// ============================================================
// Home Card 1: Personal Profile & Basic Info Sheet
// ============================================================
export function openProfileSheet() {
    const bodyHtml = `
        <div class="space-y-4">
            <div class="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D5] space-y-1">
                <h4 class="text-base font-bold text-[#211C18] leading-snug">Abdulhakim Ahmed Fadl Qaid</h4>
                <p class="text-xs font-semibold text-[#8F6D3B]">System Architect &amp; Backend Engineer</p>
                <p class="text-xs text-[#6E655D]">Sana'a, Yemen · UTC+3 (Remote Ready)</p>
            </div>

            <p class="text-sm text-[#4A433C] leading-relaxed">
                ${t('hero_summary')}
            </p>

            <div class="grid grid-cols-2 gap-2.5">
                <div class="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E1D5]">
                    <span class="block text-[11px] text-[#6E655D]">Current Role</span>
                    <span class="block text-xs font-bold text-[#211C18] mt-0.5">System Architect @ NLT</span>
                </div>
                <div class="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E1D5]">
                    <span class="block text-[11px] text-[#6E655D]">Experience</span>
                    <span class="block text-xs font-bold text-[#211C18] mt-0.5">6+ Years (Since 2019)</span>
                </div>
            </div>

            <div class="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D5] space-y-1">
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-[#8F6D3B]">Academic Education</span>
                <p class="text-sm font-bold text-[#211C18]">${t('edu_college')}</p>
                <p class="text-xs text-[#4A433C]">${t('edu_deg_1')}</p>
                <p class="text-[11px] text-[#6E655D]">${t('edu_deg_2')} · Class of 2019</p>
            </div>
        </div>
    `;

    const footerHtml = `
        <div class="grid grid-cols-2 gap-2.5">
            <button type="button"
                    onclick="window.HakimApp.closeBottomSheet(); window.HakimApp.switchTab('experience')"
                    class="min-h-[44px] px-3 rounded-xl bg-[#FAF8F5] hover:bg-[#F6EFE2] text-[#211C18] border border-[#E8E1D5] text-xs sm:text-sm font-semibold transition cursor-pointer">
                Experience Log
            </button>
            <button type="button"
                    onclick="window.HakimApp.openContactSheet()"
                    class="min-h-[44px] px-3 rounded-xl bg-[#211C18] hover:bg-[#362E28] text-white text-xs sm:text-sm font-semibold transition cursor-pointer">
                Contact Me
            </button>
        </div>
    `;

    openBottomSheet({
        title: t('sheet_profile_title'),
        subtitle: t('sheet_profile_sub'),
        bodyHtml,
        footerHtml,
    });
}

// ============================================================
// Home Card 2: Capabilities & Skills Sheet (Mobile) / Tab (Desktop)
// ============================================================
export function openSkillsSheet() {
    const lang = getLang();

    const bodyHtml = `
        <div class="space-y-3">
            ${SKILL_GROUPS.map((group) => `
                <div class="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8E1D5] space-y-2.5">
                    <div class="flex items-center gap-2.5">
                        <div class="w-9 h-9 rounded-xl bg-[#F6EFE2] border border-[#E6D5B8] text-[#8F6D3B] flex items-center justify-center shrink-0">
                            <i class="${group.icon} text-sm"></i>
                        </div>
                        <div class="min-w-0">
                            <h4 class="text-sm font-bold text-[#211C18] leading-snug">${group.title[lang]}</h4>
                            <p class="text-xs text-[#6E655D] leading-snug mt-0.5">${group.desc[lang]}</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-1.5 pt-1">
                        ${group.tags.map((tag) => `
                            <span class="text-[11px] font-mono-code px-2 py-0.5 rounded-md bg-white text-[#211C18] border border-[#E8E1D5]">
                                ${tag}
                            </span>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;

    const footerHtml = `
        <button type="button"
                onclick="window.HakimApp.closeBottomSheet(); window.HakimApp.switchTab('skills')"
                class="w-full min-h-[46px] rounded-xl bg-[#211C18] hover:bg-[#362E28] text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer">
            <i class="fa-solid fa-sliders text-xs"></i>
            <span>${t('sheet_skills_open_all')}</span>
        </button>
    `;

    openBottomSheet({
        title: t('sheet_skills_title'),
        subtitle: t('sheet_skills_sub'),
        bodyHtml,
        footerHtml,
    });
}

export function openSkillsEntry() {
    openSkillsSheet();
}

// ============================================================
// Mobile Systems Directory Bottom Sheet (Card 1 on Mobile)
// ============================================================
export function openSystemsSheet() {
    const lang = getLang();
    const chevron = lang === 'ar' ? '‹' : '›';

    const bodyHtml = `
        <div class="space-y-3">
            ${PROJECTS.map((proj) => `
                <button type="button"
                        onclick="window.HakimApp.openProjectSheet('${proj.id}', true)"
                        class="w-full p-3.5 rounded-2xl bg-[#FAF8F5] hover:bg-[#F6EFE2]/70 border border-[#E8E1D5] hover:border-[#B8935E] flex items-center justify-between gap-3.5 text-start transition active:scale-[0.99] cursor-pointer group">
                    <div class="flex items-center gap-3.5 min-w-0">
                        ${renderBrandEmblem(proj, 'sm')}
                        <div class="min-w-0">
                            <span class="block text-sm font-bold text-[#211C18] group-hover:text-[#8F6D3B] leading-snug truncate">
                                ${proj.title[lang]}
                            </span>
                            <span class="block text-xs text-[#6E655D] truncate mt-0.5">
                                ${proj.company} · ${proj.badge[lang]}
                            </span>
                        </div>
                    </div>
                    <span class="w-8 h-8 rounded-full bg-white border border-[#E8E1D5] text-[#8F6D3B] flex items-center justify-center font-bold shrink-0">
                        ${chevron}
                    </span>
                </button>
            `).join('')}
        </div>
    `;

    const footerHtml = `
        <button type="button"
                onclick="window.HakimApp.closeBottomSheet(); window.HakimApp.switchTab('projects')"
                class="w-full min-h-[46px] rounded-xl bg-[#211C18] hover:bg-[#362E28] text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer">
            <i class="fa-solid fa-layer-group text-xs"></i>
            <span>${t('sheet_systems_open_all')}</span>
        </button>
    `;

    openBottomSheet({
        title: t('sheet_systems_title'),
        subtitle: t('sheet_systems_sub'),
        bodyHtml,
        footerHtml,
    });
}

export function openSystemsEntry() {
    if (window.innerWidth < 768) {
        openSystemsSheet();
    } else {
        window.HakimApp.switchTab('projects');
    }
}

// ============================================================
// Inner Tabs Renderers (Projects, Experience, Skills)
// ============================================================
export function renderProjects(filter = activeProjectFilter) {
    activeProjectFilter = filter;
    const container = document.getElementById('projectsGrid');
    if (!container) return;

    const lang = getLang();
    const list = filter === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);
    container.innerHTML = list.map((p) => renderProjectCard(p, lang)).join('');

    document.querySelectorAll('[data-project-filter]').forEach((btn) => {
        const isActive = btn.getAttribute('data-project-filter') === filter;
        btn.classList.toggle('bg-[#211C18]', isActive);
        btn.classList.toggle('text-white', isActive);
        btn.classList.toggle('border-[#211C18]', isActive);
        btn.classList.toggle('bg-white', !isActive);
        btn.classList.toggle('text-[#4A433C]', !isActive);
        btn.classList.toggle('border-[#E8E1D5]', !isActive);
    });
}

let activeExpId = 'exp-nlt';
let expScrollBound = false;

function getExperienceMilestones() {
    return [
        ...EXPERIENCES.map((exp) => ({ id: exp.id, label: exp.yearTag })),
        { id: 'exp-education', label: '2019' },
    ];
}

export function setActiveExperienceYear(targetId) {
    activeExpId = targetId;
    document.querySelectorAll('[data-exp-year-btn]').forEach((btn) => {
        const isMatch = btn.getAttribute('data-exp-year-btn') === targetId;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-current', isMatch ? 'true' : 'false');
        if (isMatch && btn.parentElement && btn.parentElement.id === 'expYearMobileBar') {
            btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    });
}

export function scrollToExperience(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    setActiveExperienceYear(targetId);
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function syncExperienceScrollspy() {
    const expSection = document.querySelector('[data-view="experience"]');
    if (!expSection || !expSection.classList.contains('is-active')) return;

    const milestones = Array.from(document.querySelectorAll('[data-exp-milestone]'));
    if (!milestones.length) return;

    // If near bottom of page, activate the last milestone (Education 2019)
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 130) {
        setActiveExperienceYear(milestones[milestones.length - 1].getAttribute('data-exp-milestone'));
        return;
    }

    const anchorY = 170;
    let chosen = milestones[0].getAttribute('data-exp-milestone');
    for (const el of milestones) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
            chosen = el.getAttribute('data-exp-milestone');
        }
    }
    setActiveExperienceYear(chosen);
}

function bindExperienceScrollspy() {
    if (expScrollBound) return;
    expScrollBound = true;
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                syncExperienceScrollspy();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

export function renderExperience() {
    const container = document.getElementById('experienceList');
    const floatingRail = document.getElementById('expYearFloatingRail');
    const mobileBar = document.getElementById('expYearMobileBar');
    if (!container) return;
    const lang = getLang();

    container.innerHTML = EXPERIENCES.map((exp, idx) => `
        <div id="${exp.id}" data-exp-milestone="${exp.id}" class="scroll-mt-24 relative pl-9 sm:pl-12 pb-8">
            <!-- Continuous Vertical Timeline Rail -->
            <span aria-hidden="true"
                  class="absolute left-[17px] sm:left-[21px] top-6 bottom-0 w-[2px] bg-[#E6D5B8]"></span>

            <!-- Milestone Node Dot -->
            ${exp.current
                ? `<span aria-hidden="true" class="absolute left-[10px] sm:left-[14px] top-5 w-4 h-4 rounded-full bg-[#B8935E] ring-4 ring-[#F6EFE2] border-2 border-white z-10"></span>`
                : `<span aria-hidden="true" class="absolute left-[11px] sm:left-[15px] top-5 w-3.5 h-3.5 rounded-full bg-white border-[3px] border-[#B8935E] z-10"></span>`
            }

            <!-- Downward Chronological Arrow Connector -->
            <span aria-hidden="true"
                  class="absolute left-[7px] sm:left-[11px] bottom-2 w-[22px] h-[22px] rounded-full bg-[#FAF8F5] border border-[#E6D5B8] text-[#B8935E] flex items-center justify-center z-10">
                <i class="fa-solid fa-arrow-down text-[9px]"></i>
            </span>

            <article class="editorial-card rounded-2xl p-5 sm:p-6 space-y-4">
                <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3.5 border-b border-[#EAE4DC]">
                    <div class="space-y-1">
                        <div class="flex flex-wrap items-center gap-2">
                            <h3 class="text-base sm:text-lg font-bold text-[#211C18]">
                                ${exp.company[lang]}
                            </h3>
                            ${exp.current ? `
                                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F6EFE2] text-[#8F6D3B] border border-[#E6D5B8]">
                                    ${t('exp_current')}
                                </span>
                            ` : ''}
                        </div>
                        <p class="text-sm font-medium text-[#8F6D3B]">${exp.role[lang]}</p>
                    </div>
                    <span class="text-xs font-mono-code text-[#6E655D] bg-[#F5F1EA] px-3 py-1 rounded-lg border border-[#E8E1D5] self-start whitespace-nowrap">
                        ${exp.period[lang]}
                    </span>
                </div>

                <ul class="space-y-2.5 text-sm text-[#4A433C] leading-relaxed">
                    ${exp.bullets[lang].map((b) => `
                        <li class="flex items-start gap-2.5">
                            <span class="w-1.5 h-1.5 rounded-full bg-[#B8935E] mt-2.5 shrink-0"></span>
                            <span class="prose-comfort">${b}</span>
                        </li>
                    `).join('')}
                </ul>
            </article>
        </div>
    `).join('');

    const milestones = getExperienceMilestones();

    if (floatingRail) {
        floatingRail.innerHTML = milestones.map((m) => `
            <button type="button"
                    data-exp-year-btn="${m.id}"
                    onclick="window.HakimApp.scrollToExperience('${m.id}')"
                    class="exp-year-btn ${m.id === activeExpId ? 'is-active' : ''} px-3 py-2 rounded-full font-mono-code text-[11px] font-semibold tracking-tight whitespace-nowrap cursor-pointer shadow-xs">
                ${m.label}
            </button>
        `).join('');
    }

    if (mobileBar) {
        mobileBar.innerHTML = milestones.map((m) => `
            <button type="button"
                    data-exp-year-btn="${m.id}"
                    onclick="window.HakimApp.scrollToExperience('${m.id}')"
                    class="exp-year-btn ${m.id === activeExpId ? 'is-active' : ''} min-h-[34px] px-3.5 py-1 rounded-full font-mono-code text-xs font-semibold shrink-0 cursor-pointer">
                ${m.label}
            </button>
        `).join('');
    }

    bindExperienceScrollspy();
    syncExperienceScrollspy();
}

export function renderSkills() {
    const container = document.getElementById('skillsGrid');
    if (!container) return;
    const lang = getLang();

    container.innerHTML = SKILL_GROUPS.map((group) => `
        <article class="editorial-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div class="space-y-3">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-[#F6EFE2] border border-[#E6D5B8] text-[#8F6D3B] flex items-center justify-center shrink-0">
                        <i class="${group.icon} text-base"></i>
                    </div>
                    <h3 class="text-base font-bold text-[#211C18] leading-snug">
                        ${group.title[lang]}
                    </h3>
                </div>
                <p class="text-sm text-[#4A433C] leading-relaxed">
                    ${group.desc[lang]}
                </p>
            </div>

            <div class="pt-3 border-t border-[#EAE4DC] flex flex-wrap gap-1.5">
                ${group.tags.map((tag) => `
                    <span class="text-xs font-mono-code px-2.5 py-1 rounded-lg bg-[#F5F1EA] text-[#211C18] border border-[#E8E1D5]">
                        ${tag}
                    </span>
                `).join('')}
            </div>
        </article>
    `).join('');
}

export function openProjectSheet(projectId, fromSystemsSheet = false) {
    const proj = PROJECTS.find((p) => p.id === projectId);
    if (!proj) return;
    const lang = getLang();

    if (typeof window.gtag === 'function') {
        window.gtag('event', 'view_project', {
            project_id: proj.id,
            project_name: proj.title.en,
            project_category: proj.category,
        });
    }

    const bodyHtml = `
        <div class="space-y-5">
            ${renderProjectVisual(proj)}

            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span class="px-2.5 py-1 rounded-full bg-[#F6EFE2] text-[#8F6D3B] font-semibold border border-[#E6D5B8]">
                    ${proj.badge[lang]}
                </span>
                <span class="text-[#6E655D] font-medium">${proj.role[lang]} · ${proj.year}</span>
            </div>

            <p class="text-sm text-[#4A433C] leading-relaxed">
                ${proj.summary[lang]}
            </p>

            <div class="space-y-2.5">
                <h4 class="text-xs font-bold uppercase tracking-wider text-[#6E655D]">
                    ${t('sheet_scope_label')}
                </h4>
                <ul class="space-y-2 text-sm text-[#4A433C] leading-relaxed">
                    ${proj.highlights[lang].map((item) => `
                        <li class="flex items-start gap-2.5">
                            <span class="w-1.5 h-1.5 rounded-full bg-[#B8935E] mt-2 shrink-0"></span>
                            <span>${item}</span>
                        </li>
                    `).join('')}
                </ul>
            </div>

            <div class="space-y-2">
                <h4 class="text-xs font-bold uppercase tracking-wider text-[#6E655D]">
                    ${t('sheet_stack_label')}
                </h4>
                <div class="flex flex-wrap gap-1.5">
                    ${proj.stack.map((tech) => `
                        <span class="text-xs font-mono-code px-2.5 py-1 rounded-lg bg-[#F5F1EA] text-[#211C18] border border-[#E8E1D5]">
                            ${tech}
                        </span>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    const footerHtml = proj.liveUrl
        ? `
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a href="${proj.liveUrl}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="w-full min-h-[46px] px-4 rounded-xl bg-[#B8935E] hover:bg-[#8F6D3B] text-white text-sm font-semibold transition flex items-center justify-center gap-2">
                    <span>${t('visit_website')}</span>
                    <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i>
                </a>
                <button type="button"
                        onclick="window.HakimApp.openContactSheet('${proj.title[lang].replace(/'/g, '')}')"
                        class="w-full min-h-[46px] px-4 rounded-xl bg-[#211C18] hover:bg-[#362E28] text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer">
                    <i class="fa-regular fa-paper-plane text-xs"></i>
                    <span>${t('sheet_discuss_btn')}</span>
                </button>
            </div>
        `
        : `
            <button type="button"
                    onclick="window.HakimApp.openContactSheet('${proj.title[lang].replace(/'/g, '')}')"
                    class="w-full min-h-[46px] rounded-xl bg-[#211C18] hover:bg-[#362E28] text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer">
                <i class="fa-regular fa-paper-plane text-xs"></i>
                <span>${t('sheet_discuss_btn')}</span>
            </button>
        `;

    openBottomSheet({
        title: proj.title[lang],
        subtitle: `${proj.company} · ${t('sheet_project_sub')}`,
        bodyHtml,
        footerHtml,
        onBack: fromSystemsSheet ? () => openSystemsSheet() : null,
    });
}

export function openContactSheet(prefillTopic = '') {
    const bodyHtml = `
        <div class="space-y-4">
            <!-- Direct One-Tap WhatsApp Shortcut -->
            <a href="${CONTACT_INFO.whatsappUrl}"
               target="_blank"
               rel="noopener noreferrer"
               class="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-sm font-semibold transition flex items-center justify-center gap-2.5 shadow-sm">
                <i class="fa-brands fa-whatsapp text-lg leading-none"></i>
                <span>${t('btn_whatsapp_direct')}</span>
            </a>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button type="button"
                        onclick="window.HakimApp.copyEmail()"
                        class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F6EFE2] border border-[#E8E1D5] flex items-center justify-between gap-2 text-start transition cursor-pointer">
                    <div class="min-w-0">
                        <span class="block text-[11px] text-[#6E655D] font-medium">${t('contact_email_label')}</span>
                        <span class="block text-xs font-mono-code text-[#211C18] truncate">${CONTACT_INFO.email}</span>
                    </div>
                    <i class="fa-regular fa-copy text-xs text-[#8F6D3B] shrink-0"></i>
                </button>

                <button type="button"
                        onclick="window.HakimApp.copyPhone()"
                        class="min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#F6EFE2] border border-[#E8E1D5] flex items-center justify-between gap-2 text-start transition cursor-pointer">
                    <div class="min-w-0">
                        <span class="block text-[11px] text-[#6E655D] font-medium">${t('contact_phone_label')}</span>
                        <span class="block text-xs font-mono-code text-[#211C18] whitespace-nowrap" dir="ltr">${CONTACT_INFO.phoneDisplay}</span>
                    </div>
                    <i class="fa-regular fa-copy text-xs text-[#8F6D3B] shrink-0"></i>
                </button>
            </div>

            <form id="sheetContactForm" class="space-y-3.5" onsubmit="window.HakimApp.handleInquirySubmit(event, 'sheet', 'email')">
                <div>
                    <label for="sheetName" class="block text-xs font-semibold text-[#211C18] mb-1.5">${t('form_name')}</label>
                    <input id="sheetName" type="text" required
                           placeholder="${t('form_name_ph')}"
                           class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D5] focus:bg-white focus:border-[#B8935E] focus:outline-none text-sm text-[#211C18] transition">
                </div>

                <div>
                    <label for="sheetEmail" class="block text-xs font-semibold text-[#211C18] mb-1.5">${t('form_email')}</label>
                    <input id="sheetEmail" type="email"
                           placeholder="${t('form_email_ph')}"
                           class="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D5] focus:bg-white focus:border-[#B8935E] focus:outline-none text-sm text-[#211C18] transition">
                </div>

                <div>
                    <label for="sheetMessage" class="block text-xs font-semibold text-[#211C18] mb-1.5">${t('form_message')}</label>
                    <textarea id="sheetMessage" rows="3" required
                              placeholder="${t('form_message_ph')}"
                              class="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8E1D5] focus:bg-white focus:border-[#B8935E] focus:outline-none text-sm text-[#211C18] transition resize-none">${prefillTopic ? `Inquiry regarding: ${prefillTopic}` : ''}</textarea>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                    <button type="submit"
                            class="w-full min-h-[46px] px-4 rounded-xl bg-[#211C18] hover:bg-[#362E28] text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer">
                        <i class="fa-regular fa-envelope text-xs"></i>
                        <span>${t('form_send_email')}</span>
                    </button>
                    <button type="button"
                            onclick="window.HakimApp.handleInquirySubmit(event, 'sheet', 'whatsapp')"
                            class="w-full min-h-[46px] px-4 rounded-xl bg-[#B8935E] hover:bg-[#8F6D3B] text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer">
                        <i class="fa-brands fa-whatsapp text-base"></i>
                        <span>${t('form_send_whatsapp')}</span>
                    </button>
                </div>
            </form>
        </div>
    `;

    openBottomSheet({
        title: t('sheet_contact_title'),
        subtitle: t('sheet_contact_sub'),
        bodyHtml,
    });
}

export function handleInquirySubmit(event, source, channel) {
    if (event) event.preventDefault();

    const prefix = source === 'sheet' ? 'sheet' : 'contact';
    const name = document.getElementById(`${prefix}Name`)?.value.trim() || '';
    const email = document.getElementById(`${prefix}Email`)?.value.trim() || '';
    const message = document.getElementById(`${prefix}Message`)?.value.trim() || '';

    if (!name || !message) {
        showToast(t('toast_form_missing'));
        return;
    }

    if (channel === 'whatsapp') {
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'contact_submit', { channel: 'whatsapp', source });
        }
        let text = `Hello Eng. Abdulhakim,\nName: ${name}`;
        if (email) text += `\nEmail: ${email}`;
        text += `\n\n${message}`;
        window.open(`${CONTACT_INFO.whatsappUrl}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    } else {
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'contact_submit', { channel: 'email', source });
        }
        const subject = encodeURIComponent(`Inquiry from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email || 'N/A'}\n\n${message}`);
        window.location.href = `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`;
    }

    if (source === 'sheet') {
        closeBottomSheet();
    }
}

export function renderAllDynamicViews() {
    renderHeroSlider();
    renderProjects(activeProjectFilter);
    renderExperience();
    renderSkills();
}

export function copyEmail() {
    copyToClipboard(CONTACT_INFO.email, 'toast_copied_email');
}

export function copyPhone() {
    copyToClipboard(CONTACT_INFO.phoneDisplay, 'toast_copied_phone');
}
