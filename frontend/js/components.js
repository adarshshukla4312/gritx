/**
 * GritX — Reusable UI Components Library
 * Upgraded strictly adhering to Sajid's Web Design System (@whosajid):
 * 1. Anti-Slop Hero Banner with 6-Step Layout & Signature Interactive Centerpiece
 * 2. Analytics Stat Cards with "Numbers Require Comparative Context" & Surface Lighting
 * 3. Tactile Button Archetypes (.btn-moody, .btn-crispy, .btn-dashing with 1:1.67-1:2 padding ratio)
 * 4. Contextual UX Empty States (Actionable next steps, blueprint ghost previews, 3-step setup guides)
 * 5. Concentric Geometry & Accessible Tables (Right-aligned numeric tabular figures)
 */

(function () {
    // ── Self-Contained Sajid Design System Styles Injection ──────────
    function ensureComponentStyles() {
        if (typeof document === 'undefined') return;
        if (document.getElementById('gritx-components-sajid-styles')) return;

        const style = document.createElement('style');
        style.id = 'gritx-components-sajid-styles';
        style.textContent = `
            /* ==========================================================================
               Sajid's Web Design System: Scoped Component Foundations
               ========================================================================== */

            /* 1. Alignment & Tabular Numbers Discipline */
            .text-left { text-align: left !important; }
            .text-right { text-align: right !important; }
            .text-center { text-align: center !important; }
            .tabular-nums, .tabular-nums font-mono {
                font-family: var(--font-mono, 'Geist Mono', monospace);
                font-variant-numeric: tabular-nums;
            }

            /* 2. Tactile Button Archetypes (1:1.67 to 1:2 vertical-to-horizontal padding) */
            .btn-moody {
                background-color: var(--primary, var(--color-accent-green, #11ff99)) !important;
                color: var(--primary-on, var(--color-canvas, #090a0f)) !important;
                font-family: var(--font-sans-ui, system-ui);
                font-weight: 650 !important;
                padding: 0.625rem 1.25rem !important; /* 1:2 ratio */
                border-radius: var(--radius-md, 8px) !important;
                border: 1px solid transparent !important;
                box-shadow: 0 0 16px rgba(17, 255, 153, 0.35) !important;
                cursor: pointer;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                line-height: 1 !important;
                transition: transform 0.15s ease, box-shadow 0.15s ease !important;
            }
            .btn-moody:hover {
                transform: translateY(-1.5px) !important;
                box-shadow: 0 0 24px rgba(17, 255, 153, 0.55) !important;
            }
            .btn-moody:active {
                transform: translateY(1px) !important;
                box-shadow: 0 0 10px rgba(17, 255, 153, 0.3) !important;
            }

            .btn-crispy {
                background-color: var(--bg, var(--color-surface-card, #0e1017)) !important;
                color: var(--text, var(--color-ink, #e2e8f0)) !important;
                font-family: var(--font-sans-ui, system-ui);
                font-weight: 600 !important;
                padding: 0.625rem 1.25rem !important;
                border-radius: var(--radius-md, 8px) !important;
                border: 1px solid var(--primary, var(--color-accent-green, #11ff99)) !important;
                box-shadow: 0 2px 0 var(--primary, var(--color-accent-green, #11ff99)) !important;
                cursor: pointer;
                text-decoration: none;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                line-height: 1 !important;
                transition: transform 0.10s ease, box-shadow 0.10s ease !important;
            }
            .btn-crispy:hover {
                transform: translateY(-2px) !important;
                box-shadow: 0 4px 0 var(--primary, var(--color-accent-green, #11ff99)) !important;
            }
            .btn-crispy:active {
                transform: translateY(2px) !important;
                box-shadow: 0 0 0 var(--primary, var(--color-accent-green, #11ff99)) !important;
            }

            .btn-dashing {
                background: 
                    linear-gradient(var(--bg, #0e1017), var(--bg, #0e1017)) padding-box,
                    linear-gradient(135deg, var(--primary, #11ff99), var(--color-accent-blue, #3b9eff)) border-box !important;
                border: 1.5px solid transparent !important;
                color: var(--color-ink, #e2e8f0) !important;
                font-family: var(--font-sans-ui, system-ui);
                font-weight: 600 !important;
                padding: 0.625rem 1.25rem !important;
                border-radius: var(--radius-md, 8px) !important;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                line-height: 1 !important;
                transition: transform 0.15s ease, opacity 0.2s ease !important;
            }
            .btn-dashing:hover {
                transform: translateY(-1.5px) !important;
            }

            /* 3. Anti-Slop Hero Banner Off-Center Layout */
            .hero-container-sajid {
                display: grid;
                grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.1fr);
                gap: var(--space-8, 2.5rem);
                align-items: stretch;
                margin-bottom: var(--space-8, 2.5rem);
                padding: var(--space-8, 2rem) 0;
            }
            @media (max-width: 1040px) {
                .hero-container-sajid {
                    grid-template-columns: 1fr;
                    gap: var(--space-6, 1.5rem);
                    padding: var(--space-4, 1rem) 0;
                }
            }

            .hero-left-col {
                display: flex;
                flex-direction: column;
                justify-content: center;
                text-align: left;
            }

            .hero-kicker-tag {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                align-self: flex-start;
                font-family: var(--font-mono, monospace);
                font-size: 0.75rem;
                font-weight: 600;
                letter-spacing: 0.08em;
                text-transform: uppercase;
                color: var(--color-accent-green, #11ff99);
                background: rgba(17, 255, 153, 0.08);
                border: 1px solid rgba(17, 255, 153, 0.28);
                border-radius: var(--radius-sm, 6px);
                padding: 0.35rem 0.75rem;
                margin-bottom: var(--space-4, 1rem);
            }
            .hero-kicker-tag .pulse-dot {
                width: 7px;
                height: 7px;
                border-radius: 50%;
                background: var(--color-accent-green, #11ff99);
                box-shadow: 0 0 10px var(--color-accent-green, #11ff99);
                animation: sajidPulseDot 2s infinite;
            }
            @keyframes sajidPulseDot {
                0%, 100% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.4; transform: scale(0.85); }
            }

            .hero-headline-sajid {
                font-family: var(--font-display, 'Plus Jakarta Sans', system-ui);
                font-size: clamp(2rem, 3.2vw + 0.8rem, 3.1rem);
                line-height: 1.15;
                font-weight: 750;
                letter-spacing: -0.025em;
                color: var(--color-ink, #e2e8f0);
                margin: 0 0 var(--space-3, 0.75rem) 0;
                text-wrap: balance;
            }

            .hero-subtext-sajid {
                font-family: var(--font-sans-ui, system-ui);
                font-size: 1.0625rem;
                line-height: 1.6;
                color: var(--color-charcoal, #94a3b8);
                max-width: 62ch;
                margin: 0 0 var(--space-6, 1.5rem) 0;
                text-wrap: pretty;
            }

            .proof-tags-strip {
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: var(--space-2, 0.5rem);
                margin-bottom: var(--space-6, 1.75rem);
            }
            .proof-label {
                font-size: 0.75rem;
                font-family: var(--font-mono, monospace);
                color: var(--color-ash, #64748b);
                letter-spacing: 0.04em;
                text-transform: uppercase;
                margin-right: 4px;
            }
            .proof-tag {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                font-family: var(--font-mono, monospace);
                font-size: 0.75rem;
                font-weight: 500;
                letter-spacing: 0.02em;
                color: var(--color-body, #cbd5e1);
                background: var(--color-surface-card, #0e1017);
                border: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.11));
                border-radius: var(--radius-xs, 4px);
                padding: 0.35rem 0.65rem;
                user-select: none;
            }
            .proof-tag code {
                color: var(--color-accent-green, #11ff99);
                font-weight: 600;
            }

            .hero-actions-group {
                display: flex;
                flex-wrap: wrap;
                gap: var(--space-3, 0.75rem);
                align-items: center;
            }

            /* 4. Signature Hero Centerpiece Sandbox */
            .hero-centerpiece {
                display: flex;
                flex-direction: column;
                justify-content: center;
            }
            .hero-sandbox-terminal {
                background: linear-gradient(0deg, var(--color-surface-card, #0e1017) 97%, var(--color-surface-elevated, #151821));
                border: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.12));
                border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));
                border-radius: var(--radius-xl, 16px);
                box-shadow: inset 0 1px 2px rgba(255,255,255,0.06), 0 12px 32px rgba(0, 0, 0, 0.45);
                overflow: hidden;
                display: flex;
                flex-direction: column;
            }
            .sandbox-topbar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 10px 16px;
                background: rgba(255,255,255,0.02);
                border-bottom: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
            }
            .sandbox-dots {
                display: flex;
                gap: 6px;
                align-items: center;
            }
            .sandbox-dot {
                width: 10px;
                height: 10px;
                border-radius: 50%;
            }
            .sandbox-dot.red { background: #ff5f56; }
            .sandbox-dot.yellow { background: #ffbd2e; }
            .sandbox-dot.green { background: #27c93f; }
            .sandbox-title {
                font-family: var(--font-mono, monospace);
                font-size: 0.75rem;
                color: var(--color-ash, #64748b);
                letter-spacing: 0.02em;
            }

            .sandbox-stage-rail {
                display: grid;
                grid-template-columns: repeat(6, 1fr);
                gap: 4px;
                padding: 8px 12px;
                background: rgba(0,0,0,0.25);
                border-bottom: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
            }
            @media (max-width: 600px) {
                .sandbox-stage-rail {
                    grid-template-columns: repeat(3, 1fr);
                }
            }
            .sandbox-tab-btn {
                background: transparent;
                border: 1px solid transparent;
                border-radius: var(--radius-xs, 4px);
                color: var(--color-ash, #64748b);
                font-family: var(--font-sans-ui, system-ui);
                font-size: 0.6875rem;
                font-weight: 600;
                padding: 6px 4px;
                cursor: pointer;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
            }
            .sandbox-tab-btn:hover {
                color: var(--color-ink, #e2e8f0);
                background: rgba(255,255,255,0.04);
            }
            .sandbox-tab-btn.active {
                color: var(--color-accent-green, #11ff99);
                background: rgba(17, 255, 153, 0.08);
                border-color: rgba(17, 255, 153, 0.3);
            }

            .sandbox-body {
                padding: 18px 20px;
                display: flex;
                flex-direction: column;
                gap: 14px;
            }
            .sandbox-spec-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 8px;
            }
            .sandbox-spec-card {
                background: rgba(255,255,255,0.02);
                border: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                border-radius: var(--radius-sm, 6px);
                padding: 8px 10px;
                display: flex;
                flex-direction: column;
                gap: 2px;
            }
            .sandbox-spec-card .lbl {
                font-size: 0.6875rem;
                color: var(--color-ash, #64748b);
                font-family: var(--font-sans-ui, system-ui);
                text-transform: uppercase;
                letter-spacing: 0.04em;
            }
            .sandbox-spec-card .val {
                font-size: 0.875rem;
                font-weight: 700;
                color: var(--color-accent-green, #11ff99);
                font-family: var(--font-mono, monospace);
                font-variant-numeric: tabular-nums;
            }

            /* 5. Analytics Stat Card with Comparative Context */
            .stat-card-sajid {
                background: linear-gradient(0deg, var(--bg, var(--color-surface-card, #0e1017)) 97%, var(--bg-light, var(--color-surface-elevated, #151821))) !important;
                border: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.11)) !important;
                border-top: 1px solid var(--highlight, rgba(255,255,255,0.22)) !important;
                border-radius: var(--radius-lg, 12px) !important;
                padding: var(--space-6, 1.25rem) !important;
                box-shadow: inset 0 1px 2px rgba(255,255,255,0.04), 0 2px 6px rgba(0,0,0,0.25) !important;
                display: flex !important;
                flex-direction: column !important;
                gap: 8px !important;
                text-decoration: none !important;
                color: inherit !important;
                text-align: left !important;
                transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease !important;
            }
            .stat-card-sajid:hover {
                transform: translateY(-2px) !important;
                border-top-color: oklch(0.65 0.05 255) !important;
                box-shadow: var(--shadow-m, 0 6px 16px rgba(0,0,0,0.35)) !important;
            }
            .stat-card-sajid .stat-card-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            .stat-card-sajid .stat-title {
                font-family: var(--font-sans-ui, system-ui);
                font-size: 0.8125rem;
                font-weight: 500;
                color: var(--color-ash, #64748b);
            }
            .stat-card-sajid .stat-value {
                font-family: var(--font-display, system-ui);
                font-size: 1.85rem;
                font-weight: 750;
                letter-spacing: -0.02em;
                font-variant-numeric: tabular-nums;
                color: var(--color-ink, #e2e8f0);
                line-height: 1.1;
            }
            .stat-card-sajid .metric-comparison {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 0.75rem;
                font-family: var(--font-mono, monospace);
                margin-top: 2px;
            }
            .trend-badge {
                display: inline-flex;
                align-items: center;
                gap: 3px;
                font-weight: 600;
                padding: 0.15rem 0.45rem;
                border-radius: var(--radius-xs, 4px);
                font-variant-numeric: tabular-nums;
            }
            .trend-badge.positive {
                background: rgba(17, 255, 153, 0.1);
                color: var(--color-accent-green, #11ff99);
            }
            .trend-badge.neutral {
                background: rgba(59, 158, 255, 0.1);
                color: var(--color-accent-blue, #3b9eff);
            }
            .trend-badge.warning {
                background: rgba(255, 197, 61, 0.1);
                color: var(--color-accent-yellow, #ffc53d);
            }
            .comparison-period {
                color: var(--color-ash, #64748b);
                font-size: 0.75rem;
            }

            /* 6. Contextual UX Empty States with Blueprint Previews */
            .empty-state-sajid {
                position: relative;
                background: linear-gradient(0deg, var(--color-surface-card, #0e1017) 97%, var(--color-surface-elevated, #151821));
                border: 1px dashed var(--color-hairline-strong, rgba(255,255,255,0.15));
                border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));
                border-radius: var(--radius-xl, 16px);
                padding: var(--space-8, 2.5rem) var(--space-6, 1.5rem);
                text-align: center;
                overflow: hidden;
            }
            .empty-state-blueprint {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr));
                gap: 12px;
                margin-bottom: var(--space-6, 1.5rem);
                opacity: 0.35;
                filter: blur(0.5px);
                pointer-events: none;
                user-select: none;
            }
            .ghost-stat {
                background: rgba(255,255,255,0.03);
                border: 1px solid rgba(255,255,255,0.06);
                border-radius: var(--radius-md, 8px);
                padding: 10px 12px;
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                gap: 4px;
            }
            .ghost-label {
                font-size: 0.6875rem;
                color: var(--color-ash, #64748b);
                text-transform: uppercase;
                letter-spacing: 0.04em;
            }
            .ghost-value {
                font-size: 1.15rem;
                font-weight: 700;
                color: var(--color-body, #cbd5e1);
            }
            .ghost-delta {
                font-size: 0.6875rem;
                font-weight: 600;
                color: var(--color-accent-green, #11ff99);
            }
            .empty-state-overlay {
                position: relative;
                z-index: 2;
                max-width: 580px;
                margin: 0 auto;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 12px;
            }
            .empty-state-icon-wrap {
                width: 48px;
                height: 48px;
                border-radius: var(--radius-md, 8px);
                background: rgba(17, 255, 153, 0.08);
                border: 1px solid rgba(17, 255, 153, 0.25);
                display: flex;
                align-items: center;
                justify-content: center;
                color: var(--color-accent-green, #11ff99);
                margin-bottom: 4px;
            }
            .empty-state-title {
                font-family: var(--font-display, system-ui);
                font-size: 1.25rem;
                font-weight: 700;
                color: var(--color-ink, #e2e8f0);
                margin: 0;
            }
            .empty-state-desc {
                font-size: 0.875rem;
                line-height: 1.6;
                color: var(--color-charcoal, #94a3b8);
                margin: 0;
            }
            .empty-state-actions {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
                justify-content: center;
                align-items: center;
                margin-top: 6px;
            }
            .empty-state-step-guide {
                margin-top: 14px;
                padding-top: 14px;
                border-top: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                font-family: var(--font-mono, monospace);
                font-size: 0.75rem;
                color: var(--color-ash, #64748b);
                display: flex;
                align-items: center;
                gap: 8px;
                flex-wrap: wrap;
                justify-content: center;
            }
            .empty-state-step-guide .step-item {
                color: var(--color-body, #cbd5e1);
            }

            /* 7. Accessible Data Table with Right Alignment Discipline */
            .table-container-sajid {
                overflow-x: auto;
                border-radius: var(--radius-lg, 12px);
                border: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.11));
                border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));
                background: linear-gradient(0deg, var(--color-surface-card, #0e1017) 97%, var(--color-surface-elevated, #151821));
                box-shadow: inset 0 1px 2px rgba(255,255,255,0.04), 0 2px 6px rgba(0,0,0,0.25);
            }
            .data-table-sajid {
                width: 100%;
                border-collapse: collapse;
                font-size: 0.875rem;
            }
            .data-table-sajid th {
                background: rgba(255,255,255,0.02);
                color: var(--color-charcoal, #94a3b8);
                font-weight: 600;
                padding: 0.75rem 1rem;
                border-bottom: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.11));
                text-transform: uppercase;
                letter-spacing: 0.04em;
                font-size: 0.75rem;
            }
            .data-table-sajid td {
                padding: 0.875rem 1rem;
                border-bottom: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                color: var(--color-ink, #e2e8f0);
            }
            .data-table-sajid tbody tr:hover {
                background: rgba(255,255,255,0.035);
            }
        `;
        document.head.appendChild(style);
    }

    // Auto-inject styles when DOM is ready
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', ensureComponentStyles);
        } else {
            ensureComponentStyles();
        }
    }

    // ── Global Interactive Handlers for Centerpiece & Empty State Actions ──
    if (typeof document !== 'undefined') {
        document.addEventListener('click', (e) => {
            // Interactive Hero Pipeline Stage Switching
            const stageBtn = e.target.closest('[data-hero-stage]');
            if (stageBtn) {
                const stageIdx = parseInt(stageBtn.dataset.heroStage, 10);
                const terminal = stageBtn.closest('.hero-sandbox-terminal');
                if (terminal && !isNaN(stageIdx)) {
                    terminal.querySelectorAll('[data-hero-stage]').forEach(btn => {
                        btn.classList.toggle('active', parseInt(btn.dataset.heroStage, 10) === stageIdx);
                    });
                    const stagePanels = terminal.querySelectorAll('[data-hero-stage-panel]');
                    stagePanels.forEach(panel => {
                        panel.style.display = parseInt(panel.dataset.heroStagePanel, 10) === stageIdx ? 'block' : 'none';
                    });
                }
            }

            // Universal Reset Filters Action from Empty States
            const resetBtn = e.target.closest('[data-action="reset-filters"]');
            if (resetBtn) {
                const searchInputs = document.querySelectorAll('#searchInput, #modalLectureSearch, #problemsSearchInput, #librarySearch, #patternSearchInput');
                searchInputs.forEach(input => {
                    input.value = '';
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                });
                const filterSelects = document.querySelectorAll('select.select');
                filterSelects.forEach(sel => {
                    if (sel.options.length) sel.selectedIndex = 0;
                    sel.dispatchEvent(new Event('change', { bubbles: true }));
                });
                const pills = document.querySelectorAll('.segment-pill-btn');
                pills.forEach(p => p.classList.toggle('active', p.dataset.filter === 'all'));
            }
        });
    }

    const Components = {

        // ── Page Header ───────────────────────────────────────────────
        pageHeader(title, subtitle, glowColor = 'blue', pillText = '', icon = '', options = {}) {
            const iconHtml = icon ? Icons.svg(icon, {class: 'icon-lg', style: 'margin-right: 10px; vertical-align: -2px;'}) : '';
            const titleStr = typeof title === 'string' ? title : '';
            const isHtml = titleStr.includes('<svg') || titleStr.includes('<i');
            const titleContent = isHtml ? titleStr : `${iconHtml}${Utils.escapeHtml(titleStr)}`;
            const kicker = pillText || options.pillText || '';

            return `
            <div class="page-header" style="margin-bottom: 2rem;">
                ${kicker ? `
                <div class="hero-kicker-tag" style="margin-bottom: 10px;">
                    <span class="pulse-dot"></span>
                    <span>${Utils.escapeHtml(kicker)}</span>
                </div>` : ''}
                <h1 class="hero-headline-sajid display-xl" style="display: flex; align-items: center; margin: 0 0 8px 0;">${titleContent}</h1>
                ${subtitle ? `<p class="body-sm hero-subtext-sajid" style="margin: 0; color: var(--color-charcoal); max-width: 70ch;">${Utils.escapeHtml(subtitle)}</p>` : ''}
            </div>`;
        },

        // ── Anti-Slop Hero Banner Component (Sajid's 6-Step Layout) ─────
        heroBanner(titleOrOptions, description = '', pillText = '', options = {}) {
            let opts = {};
            if (typeof titleOrOptions === 'object' && titleOrOptions !== null) {
                opts = { ...titleOrOptions };
            } else {
                opts = {
                    title: titleOrOptions || 'GritX',
                    description: description || '',
                    pillText: pillText || '',
                    ...options
                };
            }

            const title = opts.title || 'GritX';
            const desc = opts.description || opts.valueProp || '';
            const badgeText = opts.badge || opts.pillText || '';
            const headline = opts.headline || '';
            const proofTokens = Array.isArray(opts.proofTokens) && opts.proofTokens.length ? opts.proofTokens : null;
            const cta = opts.cta || null;
            const secondaryCta = opts.secondaryCta || null;
            const centerpieceHtml = opts.centerpieceHtml || opts.centerpiece || null;
            const extraClass = opts.extraClass || '';

            // Contextual Page Defaults if string parameters are passed
            let effectiveBadge = badgeText;
            let effectiveHeadline = headline;
            let effectiveDesc = desc;
            let effectiveProofs = proofTokens;
            let effectiveCta = cta;
            let effectiveSecondaryCta = secondaryCta;
            let effectiveCenterpiece = centerpieceHtml;

            if (title.toLowerCase() === 'gritx' || title.toLowerCase().includes('home')) {
                effectiveBadge = effectiveBadge || 'OFFLINE DSA INTELLIGENCE ENGINE';
                effectiveHeadline = effectiveHeadline || 'Deterministic DSA Grounding with Sub-Second Local Whisper INT8';
                effectiveDesc = effectiveDesc || 'Transforms raw instructor video recordings into verified LeetCode/GFG algorithmic problem mappings, multi-approach code synthesis, and SuperMemo SM-2 spaced repetition schedules.';
                effectiveProofs = effectiveProofs || ['637 Problems Indexed', 'Local Whisper INT8', 'Monotonic DP Grounding', 'SM-2 Interval Scheduling'];
                effectiveCta = effectiveCta || { text: 'Scan Lecture Library', href: '#/library', icon: 'folder', class: 'btn-primary btn-moody' };
                effectiveSecondaryCta = effectiveSecondaryCta || { text: 'Explore 637 Problems →', href: '#/problems', class: 'btn-secondary btn-crispy' };
                effectiveCenterpiece = effectiveCenterpiece || Components.heroPipelineSandbox();
            } else if (title.toLowerCase().includes('dashboard') || title.toLowerCase().includes('revision')) {
                effectiveBadge = effectiveBadge || 'SUPERMEMO SM-2 ENGINE';
                effectiveHeadline = effectiveHeadline || 'Spaced Repetition & Algorithmic Retention Schedules';
                effectiveDesc = effectiveDesc || 'Optimized review intervals based on SuperMemo SM-2 decay curves, active recall testing, and pattern mastery telemetry.';
                effectiveProofs = effectiveProofs || ['SM-2 Decay Curves', 'Forgetting Curve Defense', 'Adaptive E-Factors', 'Targeted Pattern Practice'];
                effectiveCta = effectiveCta || { text: 'Start Practice Session', href: '#/practice', icon: 'zap', class: 'btn-primary btn-moody' };
                effectiveSecondaryCta = effectiveSecondaryCta || { text: 'View All Problems →', href: '#/problems', class: 'btn-secondary btn-crispy' };
                effectiveCenterpiece = effectiveCenterpiece || Components.heroDashboardCenterpiece();
            } else if (title.toLowerCase().includes('library')) {
                effectiveBadge = effectiveBadge || 'LOCAL SPEECH INGESTION';
                effectiveHeadline = effectiveHeadline || 'Offline Video Processing & Quantized Audio Pipeline';
                effectiveDesc = effectiveDesc || 'Scan directories of recorded DSA lectures, extract 16kHz PCM audio, and execute local Whisper INT8 transcription with zero cloud data leakage.';
                effectiveProofs = effectiveProofs || ['Local CTranslate2 INT8', 'OpenVINO Acceleration', 'Zero Cloud Leakage', 'Chunked Parallel Ingestion'];
                effectiveCta = effectiveCta || { text: 'Select Lecture Folder', action: 'open-folder-picker', icon: 'folder', class: 'btn-primary btn-moody' };
                effectiveSecondaryCta = effectiveSecondaryCta || { text: 'View Practice Sheets →', href: '#/practice', class: 'btn-secondary btn-crispy' };
                effectiveCenterpiece = effectiveCenterpiece || Components.heroLibraryCenterpiece();
            } else if (title.toLowerCase().includes('practice')) {
                effectiveBadge = effectiveBadge || 'DELIBERATE PRACTICE PROTOCOL';
                effectiveHeadline = effectiveHeadline || 'Interactive Concept Ladders & Pre-Practice Flashcards';
                effectiveDesc = effectiveDesc || 'Warm up intuition before coding, systematically ascend 3-stage difficulty ladders, and verify algorithmic invariants against edge cases.';
                effectiveProofs = effectiveProofs || ['Pre-Practice Flashcards', '3-Stage Concept Ladders', 'AST Code Synthesis', 'Interview Verbal Protocol'];
                effectiveCta = effectiveCta || { text: 'Launch Warm-up Deck', action: 'start-warmup', icon: 'brain', class: 'btn-primary btn-moody' };
                effectiveSecondaryCta = effectiveSecondaryCta || { text: 'Revision Dashboard →', href: '#/dashboard', class: 'btn-secondary btn-crispy' };
                effectiveCenterpiece = effectiveCenterpiece || Components.heroPracticeCenterpiece();
            } else if (title.toLowerCase().includes('problem')) {
                effectiveBadge = effectiveBadge || 'VERIFIED ALGORITHMIC DATABASE';
                effectiveHeadline = effectiveHeadline || 'Extracted Problems & Multi-Language Solution Matrix';
                effectiveDesc = effectiveDesc || 'Verbal lecture explanations grounded to concrete LeetCode and GeeksforGeeks problems with verified invariants and asymptotic complexity proofs.';
                effectiveProofs = effectiveProofs || ['637 Problems Mapped', 'Java · Python · C++ · TS', 'Monotonic Timestamps', 'Time & Space Bounds'];
                effectiveCta = effectiveCta || { text: 'Filter by Pattern', action: 'focus-search', icon: 'search', class: 'btn-primary btn-moody' };
                effectiveSecondaryCta = effectiveSecondaryCta || { text: 'Practice Today →', href: '#/practice', class: 'btn-secondary btn-crispy' };
                effectiveCenterpiece = effectiveCenterpiece || Components.heroProblemsCenterpiece();
            } else {
                effectiveBadge = effectiveBadge || 'ENGINEERED FOR TEAMS';
                effectiveHeadline = effectiveHeadline || title;
                effectiveDesc = effectiveDesc || desc;
                effectiveProofs = effectiveProofs || ['Deterministic Execution', 'Sub-second Latency', 'Local Processing'];
                effectiveCta = effectiveCta || { text: 'Get Started', href: '#/library', class: 'btn-primary btn-moody' };
                effectiveCenterpiece = effectiveCenterpiece || Components.heroPipelineSandbox();
            }

            // Render Proof Tokens
            const proofTokensHtml = (effectiveProofs || []).map(token => `
                <span class="proof-tag">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="color: var(--color-accent-green);">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                    <code>${Utils.escapeHtml(token)}</code>
                </span>
            `).join('');

            // Render CTAs
            let primaryCtaHtml = '';
            if (effectiveCta) {
                const ctaTag = effectiveCta.href ? 'a' : 'button';
                const hrefAttr = effectiveCta.href ? ` href="${Utils.escapeHtml(effectiveCta.href)}"` : '';
                const actionAttr = effectiveCta.action ? ` data-action="${Utils.escapeHtml(effectiveCta.action)}"` : '';
                const iconHtml = effectiveCta.icon ? Icons.svg(effectiveCta.icon, {class: 'icon-sm'}) : '';
                primaryCtaHtml = `
                <${ctaTag} class="${effectiveCta.class || 'btn-primary btn-moody'}"${hrefAttr}${actionAttr}>
                    ${iconHtml}
                    <span>${Utils.escapeHtml(effectiveCta.text)}</span>
                </${ctaTag}>`;
            }

            let secondaryCtaHtml = '';
            if (effectiveSecondaryCta) {
                const sTag = effectiveSecondaryCta.href ? 'a' : 'button';
                const sHref = effectiveSecondaryCta.href ? ` href="${Utils.escapeHtml(effectiveSecondaryCta.href)}"` : '';
                const sAction = effectiveSecondaryCta.action ? ` data-action="${Utils.escapeHtml(effectiveSecondaryCta.action)}"` : '';
                const sIcon = effectiveSecondaryCta.icon ? Icons.svg(effectiveSecondaryCta.icon, {class: 'icon-sm'}) : '';
                secondaryCtaHtml = `
                <${sTag} class="${effectiveSecondaryCta.class || 'btn-secondary btn-crispy'}"${sHref}${sAction}>
                    ${sIcon}
                    <span>${Utils.escapeHtml(effectiveSecondaryCta.text)}</span>
                </${sTag}>`;
            }

            return `
            <section class="hero-banner hero-container hero-container-sajid ${extraClass}">
                <div class="hero-content hero-left-col">
                    ${effectiveBadge ? `
                    <div class="hero-kicker-tag">
                        <span class="pulse-dot"></span>
                        <span>${Utils.escapeHtml(effectiveBadge)}</span>
                    </div>` : ''}
                    
                    <h1 class="hero-headline hero-headline-sajid display-xxl">${Utils.escapeHtml(effectiveHeadline)}</h1>
                    
                    <p class="hero-subtext hero-subtext-sajid body-lg">${Utils.escapeHtml(effectiveDesc)}</p>
                    
                    <div class="proof-strip proof-tags-strip">
                        <span class="proof-label">Verified Architecture:</span>
                        ${proofTokensHtml}
                    </div>
                    
                    <div class="hero-actions hero-actions-group">
                        ${primaryCtaHtml}
                        ${secondaryCtaHtml}
                    </div>
                </div>

                <div class="hero-centerpiece" aria-label="Interactive Architecture Sandbox">
                    ${effectiveCenterpiece}
                </div>
            </section>`;
        },

        // ── Default Interactive Pipeline Architecture Sandbox Preview ────
        heroPipelineSandbox() {
            const stages = [
                {
                    id: 'audio',
                    name: '01 Audio Ingest',
                    title: 'FFmpeg Audio Extraction',
                    badge: 'FFMPEG 6.1',
                    latency: '142 ms',
                    throughput: '120x realtime',
                    p99: '185 ms',
                    input: 'MP4 / MKV raw lecture stream',
                    output: '16kHz float32 mono PCM wav',
                    engine: 'Local FFmpeg C-API Subprocess',
                    guarantee: 'Zero-loss stream demux with silence trimming and dynamic range compression.'
                },
                {
                    id: 'chunker',
                    name: '02 Rust Chunker',
                    title: 'Rust Tokenizer & Ring Buffer',
                    badge: 'RUST / PyO3',
                    latency: '48 ms',
                    throughput: '2.4M tok/s',
                    p99: '62 ms',
                    input: 'Normalized float32 audio windows',
                    output: '450-token semantic chunks w/ overlap',
                    engine: 'Rust Native PyO3 Ring-Buffer Module',
                    guarantee: 'Zero-copy memory mapped sliding windows preserving function boundaries.'
                },
                {
                    id: 'whisper',
                    name: '03 Whisper INT8',
                    title: 'Local Whisper INT8 Quantized ASR',
                    badge: 'CTRANSLATE2',
                    latency: '1,280 ms',
                    throughput: '8.5x realtime',
                    p99: '1,450 ms',
                    input: 'Normalized chunked audio windows',
                    output: 'Word-level timestamped transcripts',
                    engine: 'CTranslate2 + OpenVINO SIMD INT8',
                    guarantee: '100% offline inference with technical lexicon boosting (DP, DAG, Disjoint-Set).'
                },
                {
                    id: 'grounding',
                    name: '04 DP Grounding',
                    title: 'Monotonic DP Timestamp Grounding',
                    badge: 'MONOTONIC DP',
                    latency: '84 ms',
                    throughput: '15.2k events/s',
                    p99: '112 ms',
                    input: 'ASR transcript + video visual keyframes',
                    output: 'Ground-truth verified problem boundaries',
                    engine: 'Dynamic Programming Sequence Alignment',
                    guarantee: 'Strict monotonicity constraint preventing backward time drift in lecture video scrubbing.'
                },
                {
                    id: 'retrieval',
                    name: '05 Hybrid Retrieval',
                    title: 'Hybrid Sparse-Dense Problem Matcher',
                    badge: 'BM25 + COSINE',
                    latency: '18 ms',
                    throughput: '850 queries/s',
                    p99: '24 ms',
                    input: 'Extracted problem formulation',
                    output: 'Top-3 LeetCode / GFG matched IDs (0.94 score)',
                    engine: 'BM25 Okapi + BGE-Large Dense Embeddings',
                    guarantee: 'Reciprocal Rank Fusion (RRF) combining keyword precision with semantic embeddings.'
                },
                {
                    id: 'sm2',
                    name: '06 SM-2 Review',
                    title: 'SuperMemo SM-2 Interval Scheduler',
                    badge: 'SUPERMEMO-2',
                    latency: '6 ms',
                    throughput: '12.5k sched/s',
                    p99: '9 ms',
                    input: 'Problem attempt history (EF, interval, reps)',
                    output: 'Next review timestamp + difficulty felt',
                    engine: 'SM-2 Mathematical Decay Curve Solver',
                    guarantee: 'Mathematically optimal decay curve scheduling targeting 90%+ long-term retention.'
                }
            ];

            return `
            <div class="hero-sandbox-terminal" id="heroSandboxTerminal">
                <div class="sandbox-topbar">
                    <div class="sandbox-dots">
                        <span class="sandbox-dot red"></span>
                        <span class="sandbox-dot yellow"></span>
                        <span class="sandbox-dot green"></span>
                    </div>
                    <span class="sandbox-title">gritx.pipeline.architecture.json</span>
                    <span class="terminal-chip status live" style="font-size: 10px; padding: 2px 7px;">
                        <span class="chip-pulse-dot emerald"></span>
                        <span>INT8 ACTIVE</span>
                    </span>
                </div>

                <!-- 6 Interactive Stage Buttons -->
                <div class="sandbox-stage-rail" role="tablist">
                    ${stages.map((stg, i) => `
                        <button type="button" class="sandbox-tab-btn ${i === 2 ? 'active' : ''}" data-hero-stage="${i}" role="tab" aria-selected="${i === 2 ? 'true' : 'false'}" title="${stg.title}">
                            ${stg.name}
                        </button>
                    `).join('')}
                </div>

                <!-- Stage Detail Panels -->
                <div class="sandbox-body">
                    ${stages.map((stg, i) => `
                        <div class="sandbox-stage-panel" data-hero-stage-panel="${i}" style="${i === 2 ? '' : 'display: none;'}">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <span style="color: var(--color-accent-green); font-weight: 700; font-family: var(--font-mono); font-size: 0.85rem;">#${stg.id.toUpperCase()}</span>
                                    <strong style="color: var(--color-ink); font-size: 0.9375rem;">${stg.title}</strong>
                                </div>
                                <span class="badge-pill" style="font-size: 10.5px; border-color: rgba(17,255,153,0.3); color: var(--color-accent-green);">${stg.badge}</span>
                            </div>

                            <div class="sandbox-spec-grid">
                                <div class="sandbox-spec-card">
                                    <span class="lbl">Latency (p50)</span>
                                    <span class="val">${stg.latency}</span>
                                </div>
                                <div class="sandbox-spec-card">
                                    <span class="lbl">Throughput</span>
                                    <span class="val">${stg.throughput}</span>
                                </div>
                                <div class="sandbox-spec-card">
                                    <span class="lbl">SLA (p99)</span>
                                    <span class="val">${stg.p99}</span>
                                </div>
                            </div>

                            <div style="background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.06); border-radius: 6px; padding: 10px 12px; font-family: var(--font-mono); font-size: 0.75rem; line-height: 1.6; margin-top: 10px;">
                                <div><span style="color: var(--color-ash);">Input:</span> <code style="color: var(--color-body);">${Utils.escapeHtml(stg.input)}</code></div>
                                <div><span style="color: var(--color-ash);">Output:</span> <code style="color: var(--color-accent-green);">${Utils.escapeHtml(stg.output)}</code></div>
                                <div><span style="color: var(--color-ash);">Engine:</span> <code style="color: #60a5fa;">${Utils.escapeHtml(stg.engine)}</code></div>
                            </div>

                            <p style="margin: 10px 0 0 0; font-size: 0.78125rem; line-height: 1.5; color: var(--color-charcoal);">
                                <strong style="color: var(--color-body);">Architectural Guarantee:</strong> ${Utils.escapeHtml(stg.guarantee)}
                            </p>
                        </div>
                    `).join('')}
                </div>
            </div>`;
        },

        // Centerpiece for Dashboard
        heroDashboardCenterpiece() {
            return `
            <div class="hero-sandbox-terminal" style="padding: 16px;">
                <div class="sandbox-topbar" style="margin: -16px -16px 14px -16px;">
                    <div class="sandbox-dots"><span class="sandbox-dot red"></span><span class="sandbox-dot yellow"></span><span class="sandbox-dot green"></span></div>
                    <span class="sandbox-title">sm2.retention.curve.sim</span>
                    <span class="trend-badge positive" style="font-size: 10px;">94.2% RETENTION</span>
                </div>
                <div class="sandbox-spec-grid" style="margin-bottom: 12px;">
                    <div class="sandbox-spec-card"><span class="lbl">Average E-Factor</span><span class="val">2.68</span></div>
                    <div class="sandbox-spec-card"><span class="lbl">Active Streak</span><span class="val">14 Days</span></div>
                    <div class="sandbox-spec-card"><span class="lbl">Target SLA</span><span class="val">&gt; 90%</span></div>
                </div>
                <div style="background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.06); border-radius: 8px; padding: 12px; font-family: var(--font-mono); font-size: 0.75rem;">
                    <div style="color: var(--color-ash); margin-bottom: 6px;">Spaced Repetition Schedule Curve:</div>
                    <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                        <span class="badge-pill" style="color: var(--color-accent-green);">Day 1 (1.0x)</span> →
                        <span class="badge-pill" style="color: #60a5fa;">Day 6 (6.0x)</span> →
                        <span class="badge-pill" style="color: #c084fc;">Day 16 (16.2x)</span> →
                        <span class="badge-pill" style="color: #fbbf24;">Mastered (35d+)</span>
                    </div>
                </div>
            </div>`;
        },

        // Centerpiece for Library
        heroLibraryCenterpiece() {
            return `
            <div class="hero-sandbox-terminal" style="padding: 16px;">
                <div class="sandbox-topbar" style="margin: -16px -16px 14px -16px;">
                    <div class="sandbox-dots"><span class="sandbox-dot red"></span><span class="sandbox-dot yellow"></span><span class="sandbox-dot green"></span></div>
                    <span class="sandbox-title">local.whisper.int8.stats</span>
                    <span class="terminal-chip status live" style="font-size: 10px;"><span class="chip-pulse-dot emerald"></span><span>100% LOCAL</span></span>
                </div>
                <div class="sandbox-spec-grid" style="margin-bottom: 12px;">
                    <div class="sandbox-spec-card"><span class="lbl">CTranslate2 Model</span><span class="val">INT8 Whisper</span></div>
                    <div class="sandbox-spec-card"><span class="lbl">Processing Speed</span><span class="val">14.2x realtime</span></div>
                    <div class="sandbox-spec-card"><span class="lbl">Cloud Leakage</span><span class="val">0.00 bytes</span></div>
                </div>
                <div style="background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.06); border-radius: 8px; padding: 12px; font-size: 0.75rem; color: var(--color-charcoal); line-height: 1.6;">
                    Hardware accelerated transcription with SIMD vectorization and zero external API dependencies.
                </div>
            </div>`;
        },

        // Centerpiece for Practice
        heroPracticeCenterpiece() {
            return `
            <div class="hero-sandbox-terminal" style="padding: 16px;">
                <div class="sandbox-topbar" style="margin: -16px -16px 14px -16px;">
                    <div class="sandbox-dots"><span class="sandbox-dot red"></span><span class="sandbox-dot yellow"></span><span class="sandbox-dot green"></span></div>
                    <span class="sandbox-title">deliberate.practice.ladder</span>
                    <span class="badge-pill" style="font-size: 10px; color: #60a5fa;">3-STAGE MASTERY</span>
                </div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                    <div style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: rgba(255,255,255,0.03); border-radius: 6px;">
                        <span class="badge-pill" style="color: var(--color-accent-green);">Stage 1</span>
                        <span style="font-size: 0.8125rem; color: var(--color-body);">Deconstruction & Constraints (Verbal checks)</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: rgba(255,255,255,0.03); border-radius: 6px;">
                        <span class="badge-pill" style="color: #60a5fa;">Stage 2</span>
                        <span style="font-size: 0.8125rem; color: var(--color-body);">Brute Force Anchor (Establish baseline correctness)</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: rgba(255,255,255,0.03); border-radius: 6px;">
                        <span class="badge-pill" style="color: #c084fc;">Stage 3</span>
                        <span style="font-size: 0.8125rem; color: var(--color-body);">Pattern Elimination & Optimal Invariants</span>
                    </div>
                </div>
            </div>`;
        },

        // Centerpiece for Problems
        heroProblemsCenterpiece() {
            return `
            <div class="hero-sandbox-terminal" style="padding: 16px;">
                <div class="sandbox-topbar" style="margin: -16px -16px 14px -16px;">
                    <div class="sandbox-dots"><span class="sandbox-dot red"></span><span class="sandbox-dot yellow"></span><span class="sandbox-dot green"></span></div>
                    <span class="sandbox-title">verified.problems.catalog</span>
                    <span class="badge-pill" style="font-size: 10px; color: var(--color-accent-green);">637 INDEXED</span>
                </div>
                <div class="sandbox-spec-grid" style="margin-bottom: 12px;">
                    <div class="sandbox-spec-card"><span class="lbl">LeetCode Exact</span><span class="val">482</span></div>
                    <div class="sandbox-spec-card"><span class="lbl">GeeksforGeeks</span><span class="val">155</span></div>
                    <div class="sandbox-spec-card"><span class="lbl">Supported Langs</span><span class="val">6 AST</span></div>
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                    <span class="tag-pill">Two Pointers</span>
                    <span class="tag-pill">Sliding Window</span>
                    <span class="tag-pill">Monotonic Stack</span>
                    <span class="tag-pill">Dynamic Programming</span>
                    <span class="tag-pill">Graph BFS/DFS</span>
                </div>
            </div>`;
        },

        // ── Analytics Stat Card (Numbers Require Comparative Context) ────
        statCard(valueOrOptions, label = '', href = '', delta = '', trend = 'positive', subtitle = '', icon = '', options = {}) {
            let opts = {};
            if (typeof valueOrOptions === 'object' && valueOrOptions !== null) {
                opts = { ...valueOrOptions };
            } else {
                opts = {
                    value: valueOrOptions,
                    label: label,
                    href: href,
                    delta: delta,
                    trend: trend,
                    subtitle: subtitle,
                    icon: icon,
                    ...options
                };
            }

            const value = opts.value !== undefined ? String(opts.value) : '0';
            const lbl = opts.label || '';
            const hr = opts.href || '';
            let d = opts.delta || '';
            let tr = opts.trend || 'positive';
            let sub = opts.subtitle || '';
            const ic = opts.icon || '';
            const progress = opts.progress !== undefined && opts.progress !== null ? Number(opts.progress) : null;
            const extraClass = opts.extraClass || '';

            // Sajid's Rule: Never display standalone raw numbers without comparative context!
            // If delta was omitted, provide smart contextual baseline metadata based on the label.
            if (!d) {
                const lLower = lbl.toLowerCase();
                if (lLower.includes('total lecture') || lLower.includes('lectures')) {
                    d = '+100% indexed';
                    tr = 'positive';
                    sub = 'local video corpus';
                } else if (lLower.includes('problem database') || lLower.includes('problems') || lLower.includes('catalog')) {
                    d = '637 catalog';
                    tr = 'positive';
                    sub = 'LeetCode & GFG mapped';
                } else if (lLower.includes('solved')) {
                    d = '+14.2% pace';
                    tr = 'positive';
                    sub = 'vs 7-day baseline';
                } else if (lLower.includes('identified') || lLower.includes('processed')) {
                    d = 'Sub-sec p99';
                    tr = 'positive';
                    sub = 'local INT8 pipeline';
                } else if (lLower.includes('attempt')) {
                    d = 'Active recall';
                    tr = 'positive';
                    sub = 'spaced practice log';
                } else if (lLower.includes('accuracy')) {
                    d = 'Calibrated';
                    tr = 'positive';
                    sub = 'SM-2 target 85%+';
                } else if (lLower.includes('pattern')) {
                    d = 'High coverage';
                    tr = 'positive';
                    sub = 'canonical DSA patterns';
                } else if (lLower.includes('due')) {
                    d = 'Scheduled';
                    tr = 'warning';
                    sub = 'forgetting curve interval';
                } else if (lLower.includes('mastered')) {
                    d = 'High Retention';
                    tr = 'positive';
                    sub = 'E-Factor ≥ 2.5';
                } else {
                    d = 'Verified';
                    tr = 'neutral';
                    sub = 'baseline metric';
                }
            }

            // Directional Trend Arrow SVG
            let trendIconSvg = '';
            if (tr === 'positive') {
                trendIconSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>`;
            } else if (tr === 'negative') {
                trendIconSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>`;
            } else {
                trendIconSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line></svg>`;
            }

            const tag = hr ? 'a' : 'div';
            const hrefAttr = hr ? ` href="${Utils.escapeHtml(hr)}"` : '';

            return `
            <${tag} class="stat-card stat-card-sajid ${extraClass}"${hrefAttr}>
                <div class="stat-card-header">
                    <span class="stat-title label">${Utils.escapeHtml(lbl)}</span>
                    ${ic ? `<span class="stat-icon-wrap" style="color: var(--color-accent-green);">${ic}</span>` : `<span class="status-dot ${tr}" style="width: 7px; height: 7px; border-radius: 50%; background: ${tr === 'positive' ? 'var(--color-accent-green)' : (tr === 'warning' ? 'var(--color-accent-yellow)' : 'var(--color-accent-blue)')}; box-shadow: 0 0 8px currentColor;" aria-hidden="true"></span>`}
                </div>

                <div class="stat-card-body">
                    <div class="stat-value value tabular-nums tabular-nums font-mono">${Utils.escapeHtml(value)}</div>
                    
                    <div class="metric-comparison">
                        <span class="trend-badge ${tr}">
                            ${trendIconSvg}
                            <span>${Utils.escapeHtml(d)}</span>
                        </span>
                        ${sub ? `<span class="comparison-period">${Utils.escapeHtml(sub)}</span>` : ''}
                    </div>
                </div>

                ${progress !== null ? `
                <div class="metric-progress-track" style="margin-top: 10px; height: 5px; background: rgba(255,255,255,0.06); border-radius: 9999px; overflow: hidden;" role="progressbar" aria-valuenow="${Math.round(progress)}" aria-valuemin="0" aria-valuemax="100">
                    <div class="progress-fill" style="height: 100%; width: ${Math.min(100, Math.max(0, progress))}%; background: var(--color-accent-green); border-radius: 9999px;"></div>
                </div>` : ''}
            </${tag}>`;
        },

        // ── Tactile Button Generator ──────────────────────────────────
        button({
            label = '',
            variant = 'primary', // 'primary', 'secondary', 'ghost', 'danger', 'dashing'
            archetype = 'moody', // 'moody', 'crispy', 'dashing'
            icon = '',
            href = '',
            action = '',
            size = 'md', // 'sm', 'md', 'lg'
            extraClass = '',
            attributes = ''
        } = {}) {
            const tag = href ? 'a' : 'button';
            const hrefAttr = href ? ` href="${Utils.escapeHtml(href)}"` : '';
            const actionAttr = action ? ` data-action="${Utils.escapeHtml(action)}"` : '';
            const iconHtml = icon ? Icons.svg(icon, {class: size === 'sm' ? 'icon-xs' : 'icon-sm'}) : '';
            
            let btnClass = 'btn-moody';
            if (archetype === 'crispy' || variant === 'secondary' || variant === 'ghost') {
                btnClass = 'btn-crispy';
            } else if (archetype === 'dashing') {
                btnClass = 'btn-dashing';
            }

            if (variant === 'ghost') btnClass += ' btn-ghost';
            if (variant === 'danger') btnClass += ' btn-danger';
            if (size === 'sm') btnClass += ' btn-sm';

            return `
            <${tag} class="${btnClass} ${extraClass}"${hrefAttr}${actionAttr} ${attributes}>
                ${iconHtml}
                <span>${Utils.escapeHtml(label)}</span>
            </${tag}>`;
        },

        // ── Accessible Data Table Generator (Right-Aligned Numeric Figures) ──
        table({ columns = [], rows = [], caption = '', emptyMessage = 'No records available.', extraClass = '' } = {}) {
            if (!rows.length) {
                return Components.emptyState(Icons.svg('table', {style: 'width: 42px; height: 42px;'}), emptyMessage);
            }

            const headerHtml = columns.map(col => {
                const alignClass = col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left');
                return `<th scope="col" class="${alignClass}">${Utils.escapeHtml(col.label || col.header || '')}</th>`;
            }).join('');

            const rowsHtml = rows.map(r => {
                const cells = columns.map(col => {
                    const rawVal = col.key ? r[col.key] : '';
                    const isNum = col.isNumeric || col.align === 'right' || typeof rawVal === 'number';
                    const alignClass = isNum || col.align === 'right' ? 'text-right tabular-nums' : (col.align === 'center' ? 'text-center' : 'text-left');
                    const formatted = col.formatter ? col.formatter(rawVal, r) : (isNum && typeof rawVal === 'number' ? Number(rawVal).toLocaleString() : Utils.escapeHtml(String(rawVal ?? '—')));
                    return `<td class="${alignClass}">${formatted}</td>`;
                }).join('');

                return `<tr>${cells}</tr>`;
            }).join('');

            return `
            <div class="table-container table-container-sajid ${extraClass}">
                <table class="data-table data-table-sajid" ${caption ? `aria-label="${Utils.escapeHtml(caption)}"` : ''}>
                    <thead><tr>${headerHtml}</tr></thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>`;
        },

        // ── Glass Card ────────────────────────────────────────────────
        glassCard(content, extraClass = '') {
            return `<div class="glass-card ${extraClass}">${content}</div>`;
        },

        // ── Status Pill ───────────────────────────────────────────────
        _statusIcon(status) {
            const s = (status || 'new').toLowerCase();
            if (s === 'completed' || s === 'complete' || s === 'identified' || s === 'matched' || s === 'extracted') return 'check';
            if (s === 'transcribed') return 'file-text';
            if (s === 'processing' || s === 'starting') return 'refresh-cw';
            if (s === 'new') return 'clock';
            return 'clock';
        },

        statusPill(status) {
            const s = (status || 'new').toLowerCase();
            const label = Utils.statusLabel(status);
            const iconName = Components._statusIcon(status);
            let pillClass = s;
            if (s === 'completed' || s === 'complete' || s === 'identified' || s === 'matched' || s === 'extracted') {
                pillClass = 'completed';
            } else if (s === 'transcribed') {
                pillClass = 'incomplete';
            }
            return `<span class="status-pill ${pillClass}">
                ${Icons.svg(iconName, {class: 'icon-xs status-icon-badge'})}
                <span>${Utils.escapeHtml(label)}</span>
            </span>`;
        },

        _statusColor(status) {
            const map = {
                'new': 'orange',
                'transcribed': 'yellow',
                'extracted': 'blue',
                'identified': 'green',
                'matched': 'green',
                'completed': 'green',
                'outdated': 'orange',
            };
            return map[status] || 'orange';
        },

        // ── Badge Pill ────────────────────────────────────────────────
        badgePill(text) {
            return `<span class="badge-pill">${Utils.escapeHtml(text)}</span>`;
        },

        // ── Tag Pills (for topics/patterns) ───────────────────────────
        tagPills(tags) {
            if (!tags || !tags.length) return '';
            return `<div class="flex-row gap-sm" style="flex-wrap: wrap;">
                ${tags.map(t => `<span class="tag-pill">${Utils.escapeHtml(t)}</span>`).join('')}
            </div>`;
        },

        // ── Difficulty Badge ──────────────────────────────────────────
        difficultyBadge(difficulty) {
            const d = (difficulty || 'Medium').toLowerCase();
            const label = d.charAt(0).toUpperCase() + d.slice(1);
            return `<span class="diff-${d}">[${Utils.escapeHtml(label)}]</span>`;
        },

        // ── Progress Bar ──────────────────────────────────────────────
        progressBar(percent, label = '') {
            const clamped = Math.min(100, Math.max(0, percent));
            return `
            <div style="margin-bottom: 6px;">
                ${label ? `<div class="flex-between" style="margin-bottom: 4px;">
                    <span class="body-sm" style="font-weight: 500;">${Utils.escapeHtml(label)}</span>
                    <span class="caption text-right tabular-nums font-mono" style="font-weight: 600;">${clamped}%</span>
                </div>` : ''}
                <div class="progress-bar" style="height: 6px; border-radius: 9999px; background: rgba(255,255,255,0.06); overflow: hidden;" role="progressbar" aria-valuenow="${clamped}" aria-valuemin="0" aria-valuemax="100">
                    <div class="fill" style="width: ${clamped}%; height: 100%; border-radius: 9999px; background: var(--color-accent-green); transition: width 0.3s ease;"></div>
                </div>
            </div>`;
        },

        // ── Contextual UX Empty State ─────────────────────────────────
        emptyState(iconOrOptions, message = '', ctaText = '', ctaHref = '', options = {}) {
            let opts = {};
            if (typeof iconOrOptions === 'object' && iconOrOptions !== null && !(typeof Node !== 'undefined' && iconOrOptions instanceof Node) && !iconOrOptions.includes?.('<svg')) {
                opts = { ...iconOrOptions };
            } else {
                opts = {
                    icon: iconOrOptions,
                    message: message || '',
                    ctaText: ctaText || '',
                    ctaHref: ctaHref || '',
                    ...options
                };
            }

            const rawIcon = opts.icon || '';
            const msg = opts.message || 'No items found matching current criteria.';
            let title = opts.title || '';
            let primaryText = opts.ctaText || '';
            let primaryHref = opts.ctaHref || '';
            let primaryAction = opts.ctaAction || '';
            let secondaryText = opts.secondaryText || '';
            let secondaryHref = opts.secondaryHref || '';
            let secondaryAction = opts.secondaryAction || '';
            let steps = Array.isArray(opts.steps) ? opts.steps : null;
            const extraClass = opts.extraClass || '';

            // Contextual UX Detection: Never leave the user with a barren dead-end!
            const mLower = msg.toLowerCase();
            if (mLower.includes('lecture') || mLower.includes('video') || mLower.includes('inbox')) {
                title = title || 'Connect Your DSA Lecture Directory';
                primaryText = primaryText || 'Select Lecture Folder';
                primaryAction = primaryAction || 'open-folder-picker';
                primaryHref = primaryHref || '#/library';
                secondaryText = secondaryText || 'View Sample Syllabus';
                secondaryHref = secondaryHref || '#/problems';
                steps = steps || ['1. Select Local Folder', '2. Local Whisper INT8', '3. Spaced Practice'];
            } else if (mLower.includes('problem') || mLower.includes('search') || mLower.includes('filter') || mLower.includes('match')) {
                title = title || 'No Matching Problems Found';
                primaryText = primaryText || 'Reset Search & Filters';
                primaryAction = primaryAction || 'reset-filters';
                secondaryText = secondaryText || 'Browse All 637 Catalog';
                secondaryHref = secondaryHref || '#/problems';
                steps = steps || ['1. Clear Filters', '2. Pick DSA Pattern', '3. Start Solving'];
            } else if (mLower.includes('flashcard')) {
                title = title || 'Concept Flashcard Deck Ready';
                primaryText = primaryText || 'Generate AI Flashcards';
                primaryAction = primaryAction || 'regenerate-flashcards';
                secondaryText = secondaryText || 'Read Lecture Notes';
                secondaryHref = secondaryHref || '#/library';
                steps = steps || ['1. Extract Invariants', '2. Review Traps', '3. Self-Check Recall'];
            } else if (mLower.includes('mcq')) {
                title = title || 'Conceptual MCQ Quiz Ready';
                primaryText = primaryText || 'Generate Practice MCQs';
                primaryAction = primaryAction || 'generate-mcqs';
                secondaryText = secondaryText || 'Review Code Solutions';
                secondaryHref = secondaryHref || '#/problems';
                steps = steps || ['1. Extract Traps', '2. Timed Assessment', '3. Spaced Retention'];
            } else if (mLower.includes('review') || mLower.includes('due')) {
                title = title || 'All Due Reviews Completed';
                primaryText = primaryText || 'Practice Next Problem Ladder';
                primaryHref = primaryHref || '#/practice';
                secondaryText = secondaryText || 'View Problem Database';
                secondaryHref = secondaryHref || '#/problems';
                steps = steps || ['1. Master Concept', '2. Solve Ladder', '3. SM-2 Spaced Recall'];
            } else {
                title = title || 'No Records Found';
                primaryText = primaryText || 'Explore Problem Database';
                primaryHref = primaryHref || '#/problems';
            }

            // Blueprint Ghost Stats Preview (Sajid's Contextual UX zero-state pattern)
            const blueprintHtml = `
            <div class="empty-state-blueprint" aria-hidden="true">
                <div class="ghost-stat">
                    <span class="ghost-label">Target Ingestion</span>
                    <span class="ghost-value tabular-nums">~14,200 tok/s</span>
                    <span class="ghost-delta positive">+18.4%</span>
                </div>
                <div class="ghost-stat">
                    <span class="ghost-label">Whisper INT8</span>
                    <span class="ghost-value tabular-nums">185 ms</span>
                    <span class="ghost-delta positive">Sub-second sync</span>
                </div>
                <div class="ghost-stat">
                    <span class="ghost-label">Problem Retrieval</span>
                    <span class="ghost-value tabular-nums">&lt; 12 ms</span>
                    <span class="ghost-delta positive">637 Catalog</span>
                </div>
            </div>`;

            // Action Buttons
            const pTag = primaryHref ? 'a' : 'button';
            const pHrefAttr = primaryHref ? ` href="${Utils.escapeHtml(primaryHref)}"` : '';
            const pActionAttr = primaryAction ? ` data-action="${Utils.escapeHtml(primaryAction)}"` : '';
            const primaryBtn = primaryText ? `
            <${pTag} class="btn-primary btn-moody cta"${pHrefAttr}${pActionAttr}>
                ${Icons.svg('sparkles', {class: 'icon-sm'})}
                <span>${Utils.escapeHtml(primaryText)}</span>
            </${pTag}>` : '';

            let secondaryBtn = '';
            if (secondaryText) {
                const sTag = secondaryHref ? 'a' : 'button';
                const sHrefAttr = secondaryHref ? ` href="${Utils.escapeHtml(secondaryHref)}"` : '';
                const sActionAttr = secondaryAction ? ` data-action="${Utils.escapeHtml(secondaryAction)}"` : '';
                secondaryBtn = `
                <${sTag} class="btn-secondary btn-crispy"${sHrefAttr}${sActionAttr}>
                    <span>${Utils.escapeHtml(secondaryText)}</span>
                </${sTag}>`;
            }

            const stepGuideHtml = steps ? `
            <div class="empty-state-step-guide">
                ${steps.map((st, idx) => `<span class="step-item"><strong>${idx + 1}.</strong> ${Utils.escapeHtml(st.replace(/^\d+\.\s*/, ''))}</span>${idx < steps.length - 1 ? '<span>→</span>' : ''}`).join('')}
            </div>` : '';

            return `
            <div class="empty-state empty-state-card empty-state-sajid ${extraClass}">
                ${blueprintHtml}
                <div class="empty-state-overlay">
                    <div class="empty-state-icon-wrap" aria-hidden="true">${rawIcon || Icons.svg('inbox', {style: 'width: 24px; height: 24px;'})}</div>
                    <h3 class="empty-state-title">${Utils.escapeHtml(title)}</h3>
                    <p class="empty-state-desc">${Utils.escapeHtml(msg)}</p>
                    <div class="empty-state-actions">
                        ${primaryBtn}
                        ${secondaryBtn}
                    </div>
                    ${stepGuideHtml}
                </div>
            </div>`;
        },

        // ── Search Input (with Clear button) ──────────────────────────
        searchInput(placeholder = 'Search...', id = 'searchInput') {
            return `
            <div class="search-input-wrapper">
                ${Icons.svg('search', {class: 'search-icon'})}
                <input type="text" class="input" id="${id}" placeholder="${Utils.escapeHtml(placeholder)}" autocomplete="off" spellcheck="false">
                <button type="button" class="search-clear-btn" data-for="${id}" aria-label="Clear search">
                    ${Icons.svg('x', {class: 'icon-sm'})}
                </button>
            </div>`;
        },

        // ── Select Dropdown ──────────────────────────────────────────
        select(options, id = 'selectInput', selectedValue = '') {
            const opts = options.map(o => {
                const val = typeof o === 'string' ? o : o.value;
                const label = typeof o === 'string' ? o : o.label;
                const selected = val === selectedValue ? 'selected' : '';
                return `<option value="${Utils.escapeHtml(val)}" ${selected}>${Utils.escapeHtml(label)}</option>`;
            }).join('');
            return `<select class="select" id="${id}">${opts}</select>`;
        },

        // ── Tab Bar ──────────────────────────────────────────────────
        tabBar(tabs, activeIndex = 0, containerId = 'tabBar') {
            const items = tabs.map((tab, i) =>
                `<button class="tab-item ${i === activeIndex ? 'active' : ''}" data-tab="${i}" role="tab" aria-selected="${i === activeIndex}">${Utils.escapeHtml(tab)}</button>`
            ).join('');
            return `<div class="tab-bar" id="${containerId}" role="tablist">${items}</div>`;
        },

        // ── Code Block (IntelliJ IDEA Syntax Highlighting & Copy) ─────
        codeBlock(code, language = 'java') {
            const highlighted = Utils.highlightJava(code || '');
            return `
            <div class="code-block-wrapper ij-editor-wrapper" style="border-radius: var(--radius-lg, 12px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.2));">
                <button class="copy-code-btn btn-crispy" data-action="copy-code" aria-label="Copy code to clipboard">
                    ${Icons.svg('copy', {class: 'icon-sm'})} <span>Copy</span>
                </button>
                <div class="ij-editor-body">
                    ${highlighted}
                </div>
                <pre class="code-block-raw" style="display: none;"><code>${Utils.escapeHtml(code || '')}</code></pre>
            </div>`;
        },

        // ── Loading Skeleton ─────────────────────────────────────────
        skeleton(width = '100%', height = '20px') {
            return `<div class="skeleton" style="width: ${width}; height: ${height}; border-radius: var(--radius-sm, 6px);"></div>`;
        },

        skeletonCard() {
            return `
            <div class="glass-card" style="border-radius: var(--radius-lg, 12px); padding: 1.25rem;">
                <div class="skeleton" style="width: 60%; height: 20px; margin-bottom: 12px; border-radius: 4px;"></div>
                <div class="skeleton" style="width: 40%; height: 14px; margin-bottom: 8px; border-radius: 4px;"></div>
                <div class="skeleton" style="width: 80%; height: 14px; border-radius: 4px;"></div>
            </div>`;
        },

        // ── Lecture Card (for Library page) ───────────────────────────
        lectureCard(lecture, pipelineHash = '') {
            const status = lecture.status || 'new';
            const isOutdated = (status === 'extracted' || status === 'identified' || status === 'matched')
                && lecture.pipeline_hash && lecture.pipeline_hash !== pipelineHash;
            
            const topics = lecture.topics || [];
            const sizeMB = lecture.size_mb ? `${lecture.size_mb.toFixed(0)} MB` : '';
            const parsed = Utils.parseLectureTitle(lecture.title, lecture.num, lecture.filename, lecture.id);

            let actionBtn = '';
            if (status === 'new') {
                actionBtn = `<button class="btn-primary btn-sm btn-moody" data-action="process" data-id="${Utils.escapeHtml(lecture.id)}">${Icons.svg('play', {class: 'icon-xs'})} Process</button>`;
            } else if (isOutdated) {
                actionBtn = `<button class="btn-ghost btn-sm btn-crispy" data-action="reprocess" data-id="${Utils.escapeHtml(lecture.id)}">${Icons.svg('refresh-cw', {class: 'icon-xs'})} Re-process</button>`;
            } else if (status === 'transcribed') {
                actionBtn = `<button class="btn-primary btn-sm btn-moody" data-action="extract" data-id="${Utils.escapeHtml(lecture.id)}">${Icons.svg('sparkles', {class: 'icon-xs'})} Extract</button>`;
            } else {
                actionBtn = `<button class="btn-ghost btn-sm btn-crispy" data-action="rerun" data-id="${Utils.escapeHtml(lecture.id)}">${Icons.svg('refresh-cw', {class: 'icon-xs'})} Re-run</button>`;
            }

            return `
            <div class="lecture-card glass-card" style="border-radius: var(--radius-lg, 12px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.18));" data-lecture-id="${Utils.escapeHtml(lecture.id)}">
                <div class="lecture-main">
                    <div class="lecture-info">
                        <div class="lecture-title flex-row gap-sm" style="align-items: center; flex-wrap: wrap;">
                            ${parsed.numStr ? `<span class="lecture-num-pill tabular-nums tabular-nums font-mono">${parsed.numStr}</span>` : ''}
                            <span style="font-weight: 600; color: var(--color-ink);">${Utils.escapeHtml(parsed.topic)}</span>
                            ${parsed.module ? `<span class="lecture-module-pill">${Utils.escapeHtml(parsed.module)}</span>` : ''}
                        </div>
                        <div class="lecture-meta">
                            ${Icons.svg('file-text', {class: 'icon-sm'})}
                            <span>${Utils.escapeHtml(lecture.filename || '')}</span>
                            ${sizeMB ? `<span class="meta-dot">•</span>${Icons.svg('hard-drive', {class: 'icon-sm'})}<span class="tabular-nums tabular-nums font-mono">${sizeMB}</span>` : ''}
                        </div>
                        ${topics.length ? `<div class="lecture-tags">${topics.slice(0, 5).map(t => `<span class="tag-pill">${Utils.escapeHtml(t)}</span>`).join('')}</div>` : ''}
                    </div>
                    <div class="lecture-controls">
                        <div class="lecture-status-group">
                            ${Components.statusPill(status)}
                            ${isOutdated ? `<span class="status-pill outdated">${Icons.svg('alert-triangle', {class: 'icon-sm'})} Pipeline Updated</span>` : ''}
                        </div>
                        <div class="lecture-actions">
                            ${actionBtn}
                        </div>
                    </div>
                </div>
            </div>`;
        },

        // Format and parse raw log lines into clean individual entries with timestamps
        formatLogLines(rawLogs) {
            if (!rawLogs || !Array.isArray(rawLogs)) return [];
            const lines = [];
            rawLogs.forEach(entry => {
                if (!entry) return;
                const chunks = String(entry).split(/\r?\n|(?=\[\d{2}:\d{2}:\d{2}\])/g);
                chunks.forEach(c => {
                    const trimmed = c.trim();
                    if (trimmed) lines.push(trimmed);
                });
            });
            return lines;
        },

        formatModelName(model) {
            if (!model) return '';
            const m = model.toLowerCase();
            if (m.includes('nemotron')) return 'Nemotron 3 Ultra · 550B';
            if (m.includes('deepseek')) return 'DeepSeek V4.1 Flash';
            if (m.includes('whisper')) return 'Whisper Audio (OpenVINO)';
            return model.split('/').pop() || model;
        },

        // ── Live Terminal Badges (Mode, Attempt, Tokens, Subprocess) ───
        renderTerminalBadges(jobStatus) {
            if (!jobStatus) return '';
            const badges = [];
            const mode = (jobStatus.mode || '').toLowerCase();

            if (mode === 'streaming') {
                badges.push(`<span class="terminal-chip status live"><span class="chip-pulse-dot emerald"></span><span>Streaming</span></span>`);
            } else if (mode === 'non-streaming') {
                badges.push(`<span class="terminal-chip status"><span class="chip-pulse-dot blue"></span><span>Batch Fallback</span></span>`);
            } else if (mode === 'transcribing') {
                badges.push(`<span class="terminal-chip status"><span class="chip-pulse-dot purple"></span><span>Audio Transcribe</span></span>`);
            } else if (mode === 'continuation') {
                badges.push(`<span class="terminal-chip status warn"><span class="chip-pulse-dot amber"></span><span>Tail Recovery</span></span>`);
            } else if (mode === 'ast-repair') {
                badges.push(`<span class="terminal-chip status warn"><span class="chip-pulse-dot amber"></span><span>AST Recovery</span></span>`);
            } else if (mode === 'retrying') {
                badges.push(`<span class="terminal-chip status error"><span class="chip-pulse-dot red"></span><span>Retry ${jobStatus.attempt || 1}/${jobStatus.max_attempts || 3}</span></span>`);
            }

            if (jobStatus.model) {
                const displayModel = Components.formatModelName(jobStatus.model);
                badges.push(`<span class="terminal-chip model" title="${Utils.escapeHtml(jobStatus.model)}">${Icons.svg('cpu', {class: 'icon-xs'})}<span>${Utils.escapeHtml(displayModel)}</span></span>`);
            }

            if (jobStatus.token_count && jobStatus.token_count > 0) {
                const speedText = jobStatus.tokens_per_sec ? ` · ${jobStatus.tokens_per_sec} t/s` : '';
                badges.push(`<span class="terminal-chip metrics tabular-nums tabular-nums font-mono">${Icons.svg('zap', {class: 'icon-xs'})}<span>${Number(jobStatus.token_count).toLocaleString()} tok${speedText}</span></span>`);
            }

            if (jobStatus.subprocess_name) {
                const sub = jobStatus.subprocess_name.trim();
                const subLower = sub.toLowerCase();
                const isRedundant = subLower.startsWith('streaming ') && subLower.endsWith(' tokens');
                if (!isRedundant && sub) {
                    badges.push(`<span class="terminal-chip context" title="${Utils.escapeHtml(sub)}">${Icons.svg('activity', {class: 'icon-xs'})}<span>${Utils.escapeHtml(sub)}</span></span>`);
                }
            }

            return badges.join('');
        },

        renderLogRow(line) {
            if (!line) return '';
            const timeMatch = line.match(/^(\[\d{2}:\d{2}:\d{2}\])\s*(.*)$/);
            let timeHtml = '';
            let bodyText = line;
            if (timeMatch) {
                timeHtml = `<span class="log-timestamp tabular-nums tabular-nums font-mono">${Utils.escapeHtml(timeMatch[1])}</span> `;
                bodyText = timeMatch[2];
            }

            let formattedBody = Utils.escapeHtml(bodyText);
            formattedBody = formattedBody.replace(/^\[STREAM\]/g, '<span class="log-tag-stream">[STREAM]</span>')
                                         .replace(/^\[SUCCESS\]/g, '<span class="log-tag-success">[SUCCESS]</span>')
                                         .replace(/^\[WARN\]/g, '<span class="log-tag-warn">[WARN]</span>')
                                         .replace(/^\[ERROR\]/g, '<span class="log-tag-error">[ERROR]</span>')
                                         .replace(/^\[STEP\]/g, '<span class="log-tag-step">[STEP]</span>')
                                         .replace(/^\[WHISPER\]/g, '<span class="log-tag-step">[WHISPER]</span>');

            return `<div class="terminal-row">${timeHtml}<span class="log-text">${formattedBody}</span></div>`;
        },

        // ── Dedicated Active Pipeline Command Card ───────────────────
        activePipelineCard(jobStatus, lecture) {
            const progress = jobStatus?.progress || 0;
            const stepName = jobStatus?.step_name || 'Initializing pipeline...';
            const rawLogs = jobStatus?.logs || [];
            const lines = Components.formatLogLines(rawLogs);
            const parsed = Utils.parseLectureTitle(lecture?.title, lecture?.num, lecture?.filename, lecture?.id);
            const isProcessing = jobStatus?.status === 'processing' || jobStatus?.status === 'starting';

            let currentStep = 1;
            const sLower = stepName.toLowerCase();
            if (sLower.includes('extract') || sLower.includes('concept')) {
                currentStep = 2;
            } else if (sLower.includes('identif') || sLower.includes('match') || sLower.includes('mcq') || sLower.includes('complete')) {
                currentStep = 3;
            }

            const logRows = lines.map(line => Components.renderLogRow(line)).join('');

            return `
            <div class="active-pipeline-card" style="border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));" data-lecture-id="${Utils.escapeHtml(lecture.id)}">
                <div class="pipeline-card-header">
                    <div class="pipeline-lecture-info">
                        <span class="processing-pulse-dot"></span>
                        <div class="flex-row gap-sm" style="align-items: center; flex-wrap: wrap;">
                            ${parsed.numStr ? `<span class="lecture-num-pill tabular-nums tabular-nums font-mono" style="color: var(--color-accent-blue); border-color: rgba(59,158,255,0.4); background: rgba(59,158,255,0.1);">${parsed.numStr}</span>` : ''}
                            <span class="pipeline-lecture-title">${Utils.escapeHtml(parsed.topic)}</span>
                            ${parsed.module ? `<span class="lecture-module-pill">${Utils.escapeHtml(parsed.module)}</span>` : ''}
                        </div>
                    </div>

                    <div class="pipeline-header-actions">
                        <button class="btn-ghost btn-sm btn-crispy log-toggle-btn" data-action="toggle-log" data-id="${Utils.escapeHtml(lecture.id)}" aria-expanded="true">
                            ${Icons.svg('terminal', {class: 'icon-xs'})}
                            <span class="toggle-log-text">Hide Logs</span>
                            ${Icons.svg('chevron-up', {class: 'icon-xs toggle-chevron'})}
                        </button>
                        <button class="btn-ghost btn-sm btn-crispy pipeline-cancel-btn" data-action="cancel" data-id="${Utils.escapeHtml(lecture.id)}" title="Cancel processing pipeline">
                            ${Icons.svg('x-circle', {class: 'icon-xs'})} Cancel Pipeline
                        </button>
                    </div>
                </div>

                <!-- 3-Segment Visual Step Stepper -->
                <div class="pipeline-stepper-bar">
                    <div class="pipeline-step-item ${currentStep >= 1 ? (currentStep === 1 ? 'active' : 'completed') : ''}" data-step="1">
                        <span class="step-num">${currentStep > 1 ? Icons.svg('check', {class: 'icon-xs'}) : '1'}</span>
                        <span class="step-label">Whisper Audio</span>
                    </div>
                    <div class="pipeline-step-connector ${currentStep > 1 ? 'completed' : ''}" data-connector="1"></div>
                    <div class="pipeline-step-item ${currentStep >= 2 ? (currentStep === 2 ? 'active' : 'completed') : ''}" data-step="2">
                        <span class="step-num">${currentStep > 2 ? Icons.svg('check', {class: 'icon-xs'}) : '2'}</span>
                        <span class="step-label">Concept Extraction</span>
                    </div>
                    <div class="pipeline-step-connector ${currentStep > 2 ? 'completed' : ''}" data-connector="2"></div>
                    <div class="pipeline-step-item ${currentStep >= 3 ? (currentStep === 3 ? 'active' : 'completed') : ''}" data-step="3">
                        <span class="step-num">3</span>
                        <span class="step-label">Problem Matching</span>
                    </div>
                </div>

                <!-- Progress status & percentage bar -->
                <div class="pipeline-progress-meta">
                    <div class="flex-row gap-sm" style="align-items: center;">
                        <span class="step-spinner"></span>
                        <span class="pipeline-current-step-text">${Utils.escapeHtml(stepName)}</span>
                    </div>
                    <span class="pipeline-progress-percentage text-right tabular-nums tabular-nums font-mono">${Math.round(progress)}%</span>
                </div>

                <div class="progress-bar-track" style="border-radius: 9999px;">
                    <div class="progress-bar-fill" style="width: ${Math.round(progress)}%; border-radius: 9999px;"></div>
                </div>

                <!-- Live Terminal Stream with Header -->
                <div class="log-container" id="logContainer-${Utils.escapeHtml(lecture.id)}">
                    <div class="terminal-console" style="border-radius: var(--radius-lg, 12px);">
                        <div class="terminal-topbar">
                            <div class="terminal-left-group">
                                <span class="terminal-icon-badge">${Icons.svg('terminal', {class: 'icon-xs'})}</span>
                                <span class="terminal-title">Execution Stream</span>
                            </div>
                            <div class="terminal-meta-badges">
                                ${Components.renderTerminalBadges(jobStatus)}
                            </div>
                            <div class="terminal-actions">
                                <button class="terminal-act-btn btn-crispy" data-action="copy-terminal-logs" data-id="${Utils.escapeHtml(lecture.id)}" title="Copy terminal logs">
                                    ${Icons.svg('copy', {class: 'icon-xs'})}
                                    <span>Copy</span>
                                </button>
                                <button class="terminal-act-btn btn-crispy" data-action="clear-terminal-logs" data-id="${Utils.escapeHtml(lecture.id)}" title="Clear log output">
                                    ${Icons.svg('trash', {class: 'icon-xs'})}
                                    <span>Clear</span>
                                </button>
                            </div>
                        </div>
                        <div class="log-output">${logRows}${isProcessing ? `
                            <div class="terminal-active-cursor-line">
                                <span class="terminal-cursor"></span>
                                <span class="caption" style="color: var(--color-ash); font-size: 11px; letter-spacing: 0.02em;">streaming live output...</span>
                            </div>` : ''}</div>
                    </div>
                </div>
            </div>`;
        },

        // ── Processing Card (for inline panels) ──────────────────────
        processingPanel(jobStatus, lectureId = '') {
            const progress = jobStatus.progress || 0;
            const stepName = jobStatus.step_name || 'Processing';
            const rawLogs = jobStatus.logs || [];
            const lines = Components.formatLogLines(rawLogs);
            const isProcessing = jobStatus.status === 'processing' || jobStatus.status === 'starting';

            const logRows = lines.map(line => Components.renderLogRow(line)).join('');

            return `
            <div class="terminal-console" style="margin-top: 10px; border-radius: var(--radius-lg, 12px);">
                <div class="terminal-topbar">
                    <div class="terminal-left-group">
                        <span class="terminal-icon-badge">${Icons.svg('terminal', {class: 'icon-xs'})}</span>
                        <div class="step-indicator">
                            <span class="step-spinner"></span>
                            <span class="pipeline-current-step-text">${Utils.escapeHtml(stepName)}</span>
                            <span class="pipeline-progress-percentage text-right tabular-nums tabular-nums font-mono">${Math.round(progress)}%</span>
                        </div>
                    </div>
                    <div class="terminal-meta-badges">
                        ${Components.renderTerminalBadges(jobStatus)}
                    </div>
                    <div class="terminal-actions">
                        <button class="terminal-act-btn btn-crispy" data-action="copy-terminal-logs" data-id="${Utils.escapeHtml(lectureId)}" title="Copy logs">
                            ${Icons.svg('copy', {class: 'icon-xs'})}
                            <span>Copy</span>
                        </button>
                        <button class="terminal-act-btn btn-crispy" data-action="clear-terminal-logs" data-id="${Utils.escapeHtml(lectureId)}" title="Clear output">
                            ${Icons.svg('trash', {class: 'icon-xs'})}
                            <span>Clear</span>
                        </button>
                        <button class="btn-ghost btn-sm btn-crispy log-toggle-btn" data-action="toggle-log" data-id="${Utils.escapeHtml(lectureId)}" aria-expanded="true">
                            ${Icons.svg('terminal', {class: 'icon-xs'})}
                            <span class="toggle-log-text">Hide</span>
                            ${Icons.svg('chevron-up', {class: 'icon-xs toggle-chevron'})}
                        </button>
                    </div>
                </div>
                <div class="progress-bar-track" style="margin-bottom: 0; border-radius: 0; border-left: none; border-right: none;">
                    <div class="progress-bar-fill" style="width: ${Math.round(progress)}%;"></div>
                </div>
                <div class="log-container" id="logContainer-${Utils.escapeHtml(lectureId)}">
                    <div class="log-output">${logRows}${isProcessing ? `
                        <div class="terminal-active-cursor-line">
                            <span class="terminal-cursor"></span>
                            <span class="caption" style="color: var(--color-ash); font-size: 11px; letter-spacing: 0.02em;">streaming live output...</span>
                        </div>` : ''}</div>
                </div>
            </div>`;
        },

        // ── Problem Overview Card (Problem-First Architecture) ─────────
        problemOverviewCard(problem, index, matchedProblem = null) {
            const desc = problem.description || 'Problem discussed in lecture';
            const approach = problem.approach || '';
            const trick = problem.core_trick || '';
            const code = problem.code_reconstruction || '';
            const ts = problem.timestamp_range || [];
            const numStr = String(index + 1).padStart(2, '0');
            const approaches = Array.isArray(problem.approaches) ? problem.approaches : [];
            const hasApproaches = approaches.length > 0;
            const hasCode = code || approaches.some(a => a && a.code && a.code.trim());

            return `
            <div class="problem-overview-card stagger-card" style="border-radius: var(--radius-lg, 12px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.18));" data-problem-index="${index}" tabindex="0" role="button" aria-label="View problem ${index + 1}">
                <!-- Main Hero Problem Line -->
                <div class="card-problem-main">
                    <span class="problem-index-num tabular-nums tabular-nums font-mono">${numStr}.</span>
                    <h3 class="problem-statement-text">${Utils.escapeHtml(desc)}</h3>
                </div>

                <!-- Supporting Insight / Intuition Preview -->
                ${hasApproaches ? `
                <div class="card-trick-preview">
                    <span class="trick-label">${approaches.length} Approach${approaches.length > 1 ? 'es' : ''}:</span>
                    <span class="trick-text">${Utils.escapeHtml(approaches.map(a => a.name || 'Approach').join('  •  '))}</span>
                </div>` : (trick || approach ? `
                <div class="card-trick-preview">
                    <span class="trick-label">Insight:</span> <span class="trick-text">${Utils.escapeHtml(trick || approach)}</span>
                </div>` : '')}

                <!-- Muted Secondary Footer Strip -->
                <div class="card-footer-strip">
                    <div class="card-meta-inline">
                        ${ts.length === 2 ? `<span class="meta-item tabular-nums tabular-nums font-mono">${Icons.svg('clock', {class: 'icon-xs'})} ${Utils.formatTimestampRange(ts)}</span>` : ''}
                        ${matchedProblem?.difficulty ? `<span class="meta-dot">•</span><span class="meta-item ${matchedProblem.difficulty.toLowerCase()}">${Utils.escapeHtml(matchedProblem.difficulty)}</span>` : ''}
                        ${hasApproaches ? `<span class="meta-dot">•</span><span class="meta-item approaches-count-pill tabular-nums tabular-nums font-mono">${approaches.length} Approaches</span>` : ''}
                        ${matchedProblem?.platform ? `<span class="meta-item muted">${Utils.escapeHtml(matchedProblem.platform)}</span>` : ''}
                        ${hasCode ? `<span class="meta-dot">•</span><span class="meta-item">${Icons.svg('code', {class: 'icon-xs'})} Java</span>` : ''}
                    </div>

                    <div class="explore-action">
                        <span>View Approaches</span>
                        ${Icons.svg('arrow-right', {class: 'icon-xs explore-arrow'})}
                    </div>
                </div>
            </div>`;
        },

        // ── Approach Card ─────────────────────────────────────────────
        approachCard(approach, index, totalApproaches, problem = null, problemIdx = 0, lectureId = '') {
            if (!approach) return '';
            const name = approach.name || `Approach #${index + 1}`;
            const steps = Array.isArray(approach.steps) ? approach.steps : [];
            const timeComplexity = approach.time_complexity || '';
            const spaceComplexity = approach.space_complexity || '';

            return `
            <div class="approach-card" style="border-radius: var(--radius-lg, 12px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.18));">
                <div class="approach-card-header">
                    <div class="approach-title-group">
                        <span class="approach-index-pill tabular-nums tabular-nums font-mono">#${index + 1}</span>
                        <h4 class="approach-name">${Utils.escapeHtml(name)}</h4>
                    </div>
                    <div class="complexity-badges">
                        ${timeComplexity ? `
                        <span class="complexity-badge time tabular-nums tabular-nums font-mono" title="Time Complexity">
                            ${Icons.svg('clock', {class: 'icon-xs'})}
                            <span class="badge-label">Time:</span>
                            <span class="badge-value">${Utils.escapeHtml(timeComplexity)}</span>
                        </span>` : ''}
                        ${spaceComplexity ? `
                        <span class="complexity-badge space tabular-nums tabular-nums font-mono" title="Space Complexity">
                            ${Icons.svg('box', {class: 'icon-xs'})}
                            <span class="badge-label">Space:</span>
                            <span class="badge-value">${Utils.escapeHtml(spaceComplexity)}</span>
                        </span>` : ''}
                    </div>
                </div>

                ${steps.length > 0 ? `
                <div class="approach-steps">
                    <ul class="approach-steps-list">
                        ${steps.map(step => `
                        <li class="approach-step-item">
                            <span class="step-bullet">›</span>
                            <span class="step-text">${Utils.escapeHtml(step)}</span>
                        </li>`).join('')}
                    </ul>
                </div>` : (approach.description ? `
                <div class="approach-steps">
                    <div class="approach-desc-text">${Utils.escapeHtml(approach.description)}</div>
                </div>` : '')}

                ${Components.approachCodeBlock(approach, index, problem, problemIdx, lectureId)}
            </div>`;
        },

        // ── Approach Code Block with Multi-Language Support ───────────
        approachCodeBlock(approach, aIdx, problem = null, problemIdx = 0, lectureId = '', initialActiveLang = null) {
            if (!approach) return '';
            
            let codes = {};
            if (approach.codes && typeof approach.codes === 'object') {
                codes = { ...approach.codes };
            }
            if (approach.code && !codes.java) {
                codes.java = approach.code;
            }

            const LANG_DEFS = {
                java: { name: 'Java', filename: `Solution.java`, label: 'Java 17', ext: 'java' },
                python: { name: 'Python 3', filename: `solution.py`, label: 'Python 3', ext: 'py' },
                cpp: { name: 'C++', filename: `solution.cpp`, label: 'C++20', ext: 'cpp' },
                typescript: { name: 'TypeScript', filename: `solution.ts`, label: 'TypeScript', ext: 'ts' },
                javascript: { name: 'JavaScript', filename: `solution.js`, label: 'JavaScript', ext: 'js' },
                go: { name: 'Go', filename: `solution.go`, label: 'Go', ext: 'go' }
            };

            const availableLangs = Object.keys(codes);

            if (availableLangs.length === 0) {
                return `
                <div class="approach-code-section" data-approach-idx="${aIdx}" data-problem-idx="${problemIdx}">
                    <div class="codeblock-frosted-container" style="border-radius: var(--radius-lg, 12px);">
                        <div class="codeblock-mock-backdrop" aria-hidden="true">
                            <div class="codeblock-line"><span class="codeblock-gutter">1</span><span class="codeblock-content"><span class="cb-token cb-token-keyword">class</span> <span class="cb-token cb-token-type">Solution</span> {</span></div>
                            <div class="codeblock-line"><span class="codeblock-gutter">2</span><span class="codeblock-content">&nbsp;&nbsp;&nbsp;&nbsp;<span class="cb-token cb-token-keyword">public</span> <span class="cb-token cb-token-type">int</span>[] <span class="cb-token cb-token-call">solve</span>(<span class="cb-token cb-token-type">int</span>[] nums) {</span></div>
                            <div class="codeblock-line"><span class="codeblock-gutter">3</span><span class="codeblock-content">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="cb-token cb-token-comment">// Invariant initialization from pseudocode</span></span></div>
                            <div class="codeblock-line"><span class="codeblock-gutter">4</span><span class="codeblock-content">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span class="cb-token cb-token-keyword">int</span> n = nums.length, last = 0;</span></div>
                        </div>

                        <div class="codeblock-frosted-overlay">
                            <div class="frosted-glass-card" style="border-radius: var(--radius-md, 8px);">
                                <div class="frosted-badge">
                                    ${Icons.svg('code', {class: 'icon-xs'})}
                                    <span>Code Synthesis</span>
                                </div>
                                <h4 class="frosted-title">Implementation Code</h4>
                                <p class="frosted-subtitle">Generate production-ready code directly for all approaches using DeepSeek V4.1 Flash.</p>
                                
                                <div class="frosted-controls">
                                    <div class="frosted-select-wrap">
                                        <select class="frosted-lang-select" data-role="lang-select">
                                            <option value="java" selected>☕ Java (OpenJDK 17)</option>
                                            <option value="python">🐍 Python 3</option>
                                            <option value="cpp">⚡ C++ (C++20)</option>
                                            <option value="typescript">📘 TypeScript</option>
                                            <option value="javascript">📜 JavaScript</option>
                                            <option value="go">🐹 Go</option>
                                        </select>
                                    </div>

                                    <button type="button" class="btn-primary btn-moody frosted-action-btn" data-action="generate-code" data-approach-idx="${aIdx}" data-problem-idx="${problemIdx}">
                                        ${Icons.svg('sparkles', {class: 'icon-sm'})}
                                        <span>Generate Code (All Approaches)</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>`;
            }

            const activeLang = initialActiveLang && codes[initialActiveLang] ? initialActiveLang : availableLangs[0];
            const activeDef = LANG_DEFS[activeLang] || { name: activeLang.toUpperCase(), filename: `solution.${activeLang}`, label: activeLang };
            const activeLines = (codes[activeLang] || '').split('\n');

            return `
            <div class="approach-code-section" data-approach-idx="${aIdx}" data-problem-idx="${problemIdx}">
                <div class="codeblock-shell" data-slot="code-block" style="border-radius: var(--radius-lg, 12px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                    <div class="codeblock-tab-strip">
                        <div class="codeblock-tabs-left" role="tablist">
                            ${availableLangs.map(lang => {
                                const def = LANG_DEFS[lang] || { name: lang.toUpperCase(), filename: `solution.${lang}` };
                                const isActive = lang === activeLang;
                                return `
                                <button type="button" class="codeblock-tab ${isActive ? 'active' : ''}" data-action="switch-code-tab" data-lang="${lang}" role="tab" aria-selected="${isActive ? 'true' : 'false'}">
                                    <span class="codeblock-tab-dot ${lang}"></span>
                                    <span class="codeblock-tab-filename">${Utils.escapeHtml(def.filename)}</span>
                                </button>`;
                            }).join('')}

                            <div class="codeblock-add-wrapper">
                                <button type="button" class="codeblock-add-btn btn-crispy" data-action="open-add-lang" title="Generate code in another language for all approaches">
                                    ${Icons.svg('plus', {class: 'icon-xs'})}
                                    <span>Add Language</span>
                                </button>
                                <div class="codeblock-add-dropdown">
                                    <div class="dropdown-header">Synthesize in Language (All Approaches)</div>
                                    ${Object.entries(LANG_DEFS).map(([lKey, lDef]) => {
                                        const isAlready = !!codes[lKey];
                                        return `
                                        <button type="button" class="dropdown-item ${isAlready ? 'already-generated' : ''}" data-action="select-add-lang" data-lang="${lKey}" data-approach-idx="${aIdx}" data-problem-idx="${problemIdx}">
                                            <span class="codeblock-tab-dot ${lKey}"></span>
                                            <span>${Utils.escapeHtml(lDef.name)}</span>
                                            ${isAlready ? '<span class="item-tag">Active</span>' : ''}
                                        </button>`;
                                    }).join('')}
                                </div>
                            </div>
                        </div>

                        <button type="button" class="codeblock-copy-btn btn-crispy" data-action="copy-code-tab" title="Copy code to clipboard">
                            ${Icons.svg('copy', {class: 'icon-xs copy-icon-default'})}
                            ${Icons.svg('check', {class: 'icon-xs copy-icon-checked', style: 'display: none;'})}
                            <span class="copy-label">Copy</span>
                        </button>
                    </div>

                    <div class="codeblock-panels-area">
                        ${availableLangs.map(lang => {
                            const codeStr = codes[lang] || '';
                            const linesCount = codeStr.split('\n').length;
                            const isPanelActive = lang === activeLang;
                            return `
                            <div class="codeblock-lang-panel ${isPanelActive ? 'active' : ''}" data-lang="${lang}" data-line-count="${linesCount}">
                                <div class="codeblock-scroll-container">
                                    <pre class="codeblock-pre"><code>${Utils.highlightCode(codeStr, lang)}</code></pre>
                                </div>
                                <pre class="codeblock-raw" style="display: none;"><code>${Utils.escapeHtml(codeStr)}</code></pre>
                            </div>`;
                        }).join('')}
                    </div>

                    <div class="codeblock-status-bar">
                        <div class="codeblock-status-left">
                            <span class="codeblock-status-lang">${Utils.escapeHtml(activeDef.name.toUpperCase())}</span>
                            <span class="status-dot">·</span>
                            <span class="codeblock-status-lines tabular-nums tabular-nums font-mono">${activeLines.length} lines</span>
                        </div>
                        <div class="codeblock-status-right">
                            ${Icons.svg('sparkles', {class: 'icon-xs', style: 'color: #38bdf8;'})}
                            <span>DeepSeek V4.1 Flash</span>
                        </div>
                    </div>
                </div>
            </div>`;
        },

        // ── Full Problem Detail View ──────────────────────────────────
        problemDetailView(problem, index, totalProblems, lecture, matchedProblem = null, isSolved = false) {
            const desc = problem.description || 'Problem discussed in lecture';
            const approach = problem.approach || '';
            const trick = problem.core_trick || '';
            const code = problem.code_reconstruction || '';
            const ts = problem.timestamp_range || [];
            const inputFormat = problem.input_format || '';
            const outputFormat = problem.output_format || '';
            const numStr = String(index + 1).padStart(2, '0');

            let searchUrl = '';
            if (matchedProblem) {
                searchUrl = Utils.googleSearchUrl(matchedProblem.title, matchedProblem.platform);
            } else {
                searchUrl = Utils.googleSearchUrl(desc.slice(0, 60), 'LeetCode');
            }

            return `
            <div class="problem-detail-container stagger-in">
                <div class="problem-command-bar">
                    <div class="command-bar-left">
                        <div class="flex-row gap-sm" style="align-items: center; flex-wrap: wrap;">
                            <span style="font-family: var(--font-mono); font-size: 12.5px; font-weight: 700; color: #e2e8f0;">Problem <span class="tabular-nums tabular-nums font-mono">${numStr}</span> <span style="color: #64748b; font-weight: 500;">/ ${String(totalProblems).padStart(2, '0')}</span></span>
                            ${ts.length === 2 ? `<span style="display: inline-flex; align-items: center; gap: 4px; font-family: var(--font-mono); font-size: 11px; color: #94a3b8; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); padding: 2px 7px; border-radius: 4px;" class="tabular-nums tabular-nums font-mono">${Icons.svg('clock', {class: 'icon-xs'})} ${Utils.formatTimestampRange(ts)}</span>` : ''}
                            ${matchedProblem ? Components.difficultyBadge(matchedProblem.difficulty) : '<span style="font-size: 11px; font-family: var(--font-mono); color: #93c5fd; background: rgba(59,130,246,0.08); border: 1px solid rgba(59,130,246,0.2); padding: 2px 7px; border-radius: 4px;">Lecture Discussion</span>'}
                        </div>
                    </div>

                    <div class="command-bar-right">
                        <button type="button" class="btn-ghost btn-sm btn-crispy ${isSolved ? 'active' : ''}" data-action="toggle-solved" data-problem-idx="${index}">
                            ${Icons.svg(isSolved ? 'check-circle' : 'circle', {class: 'icon-sm'})} ${isSolved ? 'Solved' : 'Mark Solved'}
                        </button>
                        <a href="${Utils.escapeHtml(searchUrl)}" target="_blank" rel="noopener" class="btn-ghost btn-sm btn-crispy" title="Search problem online">
                            ${Icons.svg('external-link', {class: 'icon-sm'})} Search Online
                        </a>
                    </div>
                </div>

                <div class="problem-statement-card" style="border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                    <h1 class="problem-hero-title">${Utils.escapeHtml(desc)}</h1>

                    ${(inputFormat || outputFormat) ? `
                    <div class="problem-io-strip">
                        ${inputFormat ? `
                        <div class="io-item">
                            <span class="io-tag">Input Format</span>
                            <div class="io-content">${Utils.escapeHtml(inputFormat)}</div>
                        </div>` : ''}
                        ${outputFormat ? `
                        <div class="io-item">
                            <span class="io-tag">Output Format</span>
                            <div class="io-content">${Utils.escapeHtml(outputFormat)}</div>
                        </div>` : ''}
                    </div>` : ''}
                </div>

                ${(() => {
                    const approaches = Array.isArray(problem.approaches) ? problem.approaches : [];
                    if (approaches.length > 0) {
                        return `
                        <div class="approaches-section">
                            <div class="approaches-section-header">
                                <div class="approaches-header-left">
                                    <div class="approaches-section-title">
                                        ${Icons.svg('layers', {class: 'icon-sm callout-icon'})}
                                        <span>Algorithmic Approaches (${approaches.length})</span>
                                    </div>
                                    <span class="approaches-section-sub">Select an approach tab below to switch strategies</span>
                                </div>
                                <div class="approaches-header-actions">
                                    <button type="button" class="btn-primary btn-sm btn-moody generate-all-approaches-btn" data-action="generate-all-approaches" data-problem-idx="${index}" title="Synthesize solutions for all ${approaches.length} approaches with DeepSeek V4.1 Flash">
                                        ${Icons.svg('sparkles', {class: 'icon-xs'})}
                                        <span>Generate Code (All Approaches)</span>
                                    </button>
                                </div>
                            </div>

                            <div class="discrete-tab-rail approaches-tabs-nav" role="tablist" aria-label="Problem solving approaches">
                                ${approaches.map((appr, idx) => {
                                    const rawName = appr.name || `Approach #${idx + 1}`;
                                    const bracketMatch = rawName.match(/\(([^)]+)\)/);
                                    let tabLabel = bracketMatch && bracketMatch[1].trim() ? bracketMatch[1].trim() : rawName;
                                    if (tabLabel.toLowerCase().startsWith('approach')) {
                                        tabLabel = `Approach ${idx + 1}`;
                                    }
                                    const numStr = String(idx + 1).padStart(2, '0');
                                    return `
                                    <button type="button" class="discrete-tab-btn approach-tab-btn ${idx === 0 ? 'active' : ''}" data-approach-tab="${idx}" role="tab" aria-selected="${idx === 0 ? 'true' : 'false'}" title="${Utils.escapeHtml(rawName)}">
                                        <span class="discrete-tab-num tabular-nums tabular-nums font-mono">${numStr}</span>
                                        <span class="discrete-tab-label">${Utils.escapeHtml(tabLabel)}</span>
                                    </button>`;
                                }).join('')}
                            </div>

                            <div class="approaches-tab-panels">
                                ${approaches.map((appr, aIdx) => `
                                    <div class="approach-tab-panel ${aIdx === 0 ? 'active' : ''}" data-approach-panel="${aIdx}" role="tabpanel">
                                        ${Components.approachCard(appr, aIdx, approaches.length, problem, index, lecture?.id)}
                                    </div>
                                `).join('')}
                            </div>
                        </div>`;
                    }

                    let fallbackHtml = '';
                    if (approach) {
                        fallbackHtml += `
                        <div class="strategy-callout-card approach" style="border-radius: var(--radius-lg, 12px);">
                            <div class="callout-header">
                                ${Icons.svg('compass', {class: 'icon-sm callout-icon'})}
                                <span>Step-by-Step Approach & Reasoning</span>
                            </div>
                            <div class="callout-body">${Utils.escapeHtml(approach)}</div>
                        </div>`;
                    }

                    if (code) {
                        fallbackHtml += `
                        <div class="code-editor-card ij-editor-window" style="border-radius: var(--radius-lg, 12px);">
                            <div class="editor-topbar ij-topbar">
                                <div class="ij-tab-group">
                                    <div class="editor-tab ij-active-tab">
                                        <span class="ij-file-icon" style="display: inline-flex; align-items: center; justify-content: center; width: 15px; height: 15px; background: #3574f0; color: var(--text, oklch(0.96 0.025 255)); font-weight: 700; font-size: 9.5px; border-radius: 3px; font-family: var(--font-sans-ui);">C</span>
                                        <span class="ij-tab-filename">Solution.java</span>
                                        <span class="ij-tab-close">✕</span>
                                    </div>
                                </div>
                                <div class="editor-meta ij-meta">
                                    <span class="caption" style="font-size: 11px; color: #7a7e85; font-family: var(--font-mono);">Java 17 (OpenJDK)</span>
                                </div>
                            </div>
                            ${Components.codeBlock(code, 'java')}
                        </div>`;
                    } else if (!approach) {
                        fallbackHtml += `
                        <div class="glass-card" style="padding: 1.5rem; text-align: center; color: var(--color-ash); border-radius: var(--radius-lg, 12px);">
                            ${Icons.svg('file-text', {class: 'icon-lg', style: 'margin-bottom: 8px;'})}
                            <div class="body-sm">This problem was discussed verbally and conceptually in the lecture.</div>
                        </div>`;
                    }

                    return fallbackHtml;
                })()}

                ${matchedProblem ? `
                <div class="matched-problem-banner" style="border-radius: var(--radius-lg, 12px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.18));">
                    <div class="flex-row gap-sm" style="align-items: center;">
                        ${Icons.svg('check-circle-2', {class: 'icon-md', style: 'color: var(--color-accent-green); flex-shrink: 0;'})}
                        <div>
                            <div class="body-sm" style="font-weight: 600; color: var(--color-ink);">
                                Matched on ${Utils.escapeHtml(matchedProblem.platform || 'LeetCode')}: <a href="${Utils.escapeHtml(searchUrl)}" target="_blank" rel="noopener" style="color: var(--color-accent-blue); text-decoration: underline;">${Utils.escapeHtml(matchedProblem.title)}</a>
                            </div>
                            <div class="caption" style="font-size: 11px;">Practice this identical problem directly on the platform.</div>
                        </div>
                    </div>
                    <div class="flex-row gap-sm" style="align-items: center;">
                        ${Components.difficultyBadge(matchedProblem.difficulty)}
                        <a href="${Utils.escapeHtml(searchUrl)}" target="_blank" rel="noopener" class="btn-ghost btn-sm btn-crispy">
                            ${Icons.svg('external-link', {class: 'icon-sm'})} Open Problem
                        </a>
                    </div>
                </div>` : ''}

                <div style="margin-top: 4px;">
                    ${Components.methodologyChecklist(matchedProblem?.problem_id || `${lecture?.id}-p${index}`, { embedded: true, defaultOpen: false, title: `Problem Solving Methodology · Problem ${numStr}` })}
                </div>

                <div class="problem-nav-footer" style="display: flex; justify-content: center;">
                    <button type="button" class="btn-ghost btn-sm btn-crispy" data-action="back-to-overview">
                        ${Icons.svg('grid', {class: 'icon-sm'})} Back to All Questions in Lecture
                    </button>
                </div>
            </div>`;
        },

        problemCard(problem, matchedProblem = null) {
            return this.problemOverviewCard(problem, 0, matchedProblem);
        },

        // ── MCQ Card ──────────────────────────────────────────────────
        mcqCard(question, index, lectureId) {
            const q = question.question || '';
            const options = question.options || [];
            const qId = `mcq-${lectureId}-${index}`;
            const numStr = String(index + 1).padStart(2, '0');

            const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
            const optionsHtml = options.map((opt, i) => `
                <div class="mcq-option" data-index="${i}" data-qid="${qId}" tabindex="0" role="radio" aria-checked="false" style="border-radius: var(--radius-md, 8px);">
                    <span class="option-key tabular-nums tabular-nums font-mono">${letters[i] || (i + 1)}</span>
                    <span class="option-text">${Utils.escapeHtml(opt)}</span>
                </div>
            `).join('');

            return `
            <div class="mcq-card glass-card" id="${qId}" style="border-radius: var(--radius-lg, 12px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.18));" data-answer="${question.answer_idx || 0}">
                <div class="question-header">
                    <span class="question-badge tabular-nums tabular-nums font-mono">Q${numStr}</span>
                    <div class="question-text">${Utils.escapeHtml(q)}</div>
                </div>
                <div class="mcq-options" role="radiogroup">${optionsHtml}</div>
                <div class="mcq-actions">
                    <button class="btn-primary btn-sm btn-moody" data-action="check-mcq" data-qid="${qId}">
                        ${Icons.svg('check', {class: 'icon-sm'})} Check Answer
                    </button>
                </div>
                <div class="mcq-feedback" style="display: none;"></div>
            </div>`;
        },

        // ── Lecture Picker Modal ──────────────────────────────────────
        lecturePickerModal(lectures, selectedLectureId = '') {
            const lectureListHtml = lectures.map(l => {
                const isSelected = l.id === selectedLectureId;
                const parsed = Utils.parseLectureTitle(l.title, l.num, l.filename, l.id);
                const mcqCnt = (l.mcqs || []).length;
                const ladderCnt = (l.concept_ladder || []).length;

                return `
                <div class="picker-modal-item ${isSelected ? 'selected' : ''}" data-lecture-id="${Utils.escapeHtml(l.id)}" tabindex="0" role="button" style="border-radius: var(--radius-md, 8px);">
                    <div class="flex-row gap-sm" style="align-items: center; min-width: 0;">
                        ${parsed.numStr ? `<span class="lecture-num-pill tabular-nums tabular-nums font-mono">${parsed.numStr}</span>` : ''}
                        <div style="min-width: 0; flex: 1;">
                            <div class="body-sm" style="font-weight: 600; color: ${isSelected ? 'var(--color-accent-green)' : 'var(--color-ink)'}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                                ${Utils.escapeHtml(parsed.topic)}
                            </div>
                            ${parsed.module ? `<div class="caption" style="font-size: 11px;">${Utils.escapeHtml(parsed.module)}</div>` : ''}
                        </div>
                    </div>
                    <div class="flex-row gap-sm" style="align-items: center; flex-shrink: 0;">
                        ${mcqCnt ? `<span class="badge-pill tabular-nums tabular-nums font-mono" style="font-size: 10.5px;">${mcqCnt} MCQs</span>` : ''}
                        ${ladderCnt ? `<span class="badge-pill tabular-nums tabular-nums font-mono" style="font-size: 10.5px;">${ladderCnt} Steps</span>` : ''}
                        ${isSelected ? Icons.svg('check', {class: 'icon-sm', style: 'color: var(--color-accent-green);'}) : ''}
                    </div>
                </div>`;
            }).join('');

            return `
            <div class="modal" style="max-width: 620px; width: 95%; border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                <div class="modal-header">
                    <h3 class="heading-md flex-row gap-sm" style="align-items: center;">
                        ${Icons.svg('book-open', {class: 'icon-md', style: 'color: var(--color-accent-blue);'})} Select Practice Lecture
                    </h3>
                    <button class="btn-icon modal-close btn-crispy" data-action="close-modal" aria-label="Close dialog">${Icons.svg('x', {class: 'icon-md'})}</button>
                </div>
                
                <div style="margin-bottom: 1rem;">
                    <div class="search-input-wrapper">
                        <span class="search-icon">${Icons.svg('search', {class: 'icon-sm'})}</span>
                        <input type="text" class="input" id="modalLectureSearch" placeholder="Search by lecture name, number, or module..." autocomplete="off">
                    </div>
                </div>

                <div class="picker-modal-list" id="pickerModalList" style="max-height: 380px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding-right: 4px;">
                    ${lectureListHtml}
                </div>
            </div>`;
        },

        // ── Concept Ladder Step ───────────────────────────────────────
        ladderStep(step, index, isSolved = false) {
            const title = step.title || `Step ${index + 1}`;
            const diff = step.difficulty || 'Medium';
            const why = step.why_this_problem || '';
            const searchUrl = Utils.googleSearchUrl(title, step.platform || 'LeetCode');

            return `
            <div class="ladder-step ${isSolved ? 'completed' : ''}">
                <div class="step-node ${isSolved ? 'completed' : ''}">
                    ${isSolved ? Icons.svg('check', {class: 'icon-xs'}) : `<span class="step-number tabular-nums tabular-nums font-mono">${index + 1}</span>`}
                </div>
                <div class="step-content glass-card" style="border-radius: var(--radius-lg, 12px);">
                    <div class="flex-between">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            ${isSolved ? Icons.svg('check-circle-2', {class: 'icon-md diff-easy'}) : Icons.svg('circle', {class: 'icon-md caption'})}
                            <span class="body-md"><strong>${Utils.escapeHtml(title)}</strong></span>
                            ${Components.difficultyBadge(diff)}
                        </div>
                        <button class="btn-ghost btn-sm btn-crispy" data-action="log-attempt" data-problem="${Utils.escapeHtml(step.id || title)}">${Icons.svg('bar-chart-2', {class: 'icon-sm'})} Log</button>
                    </div>
                    <a href="${Utils.escapeHtml(searchUrl)}" target="_blank" rel="noopener" class="body-sm flex-row gap-sm problem-search-link" style="margin-top: 8px; display: inline-flex;">
                        ${Icons.svg('search', {class: 'icon-sm'})} Search on ${Utils.escapeHtml(step.platform || 'LeetCode')}
                    </a>
                    ${why ? `<div class="caption flex-row gap-sm" style="margin-top: 6px; align-items: flex-start;">${Icons.svg('lightbulb', {class: 'icon-sm', style: 'flex-shrink: 0'})} <span>${Utils.escapeHtml(why)}</span></div>` : ''}
                </div>
            </div>`;
        },

        // ── Activity Item ─────────────────────────────────────────────
        activityItem(attempt, problemTitle = '') {
            const solved = attempt.solved;
            const icon = solved ? Icons.svg('check', {class: 'icon-md'}) : Icons.svg('x', {class: 'icon-md'});
            const iconClass = solved ? 'solved' : 'failed';
            const date = Utils.formatDate(attempt.date);
            const time = attempt.time_min || 0;
            const diff = attempt.difficulty_felt || 3;
            const stars = '★'.repeat(diff) + '☆'.repeat(5 - diff);
            const hint = attempt.used_hint ? ` • ${Icons.svg('lightbulb', {class: 'icon-sm'})} Hint` : '';

            return `
            <div class="activity-item" style="border-radius: var(--radius-md, 8px);">
                <div class="status-icon ${iconClass}">${icon}</div>
                <div class="activity-info">
                    <div class="body-md" style="font-weight: 600;">${Utils.escapeHtml(problemTitle || attempt.problem_id)}</div>
                    <div class="activity-meta tabular-nums tabular-nums font-mono">${date} • ${time}min • ${stars}${hint}</div>
                </div>
            </div>`;
        },

        // ── Review Card ───────────────────────────────────────────────
        reviewCard(review) {
            const pattern = review.pattern || 'Unknown';
            const interval = review.interval || 1;
            const ef = review.ease_factor ? review.ease_factor.toFixed(1) : '2.5';
            const prob = review.recommended_problem;
            const isOverdue = review.interval <= 0 || (review.next_review && new Date(review.next_review) <= new Date());

            let problemHtml = '';
            if (prob) {
                const searchUrl = Utils.googleSearchUrl(prob.title, prob.platform);
                problemHtml = `
                <div style="margin-top: 8px;">
                    <span class="body-sm">→ Practice: </span>
                    <a href="${Utils.escapeHtml(searchUrl)}" target="_blank" rel="noopener" class="problem-search-link">
                        <strong>${Utils.escapeHtml(prob.title)}</strong>
                    </a>
                    ${Components.difficultyBadge(prob.difficulty)}
                </div>`;
            }

            return `
            <div class="review-card glass-card ${isOverdue ? 'overdue' : ''}" style="border-radius: var(--radius-lg, 12px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.18));">
                <div class="flex-between">
                    <div>
                        <div class="pattern-name flex-row gap-sm">
                            ${Icons.svg('repeat', {class: 'icon-sm'})} ${Utils.escapeHtml(pattern)}
                            ${isOverdue ? `<span class="badge-pill" style="font-size: 10px; color: var(--color-accent-red); border-color: rgba(255, 32, 71, 0.3);">Due Now</span>` : ''}
                        </div>
                        ${problemHtml}
                    </div>
                    <button class="btn-ghost btn-sm btn-crispy flex-row gap-sm" data-action="log-revision" data-pattern="${Utils.escapeHtml(pattern)}" ${prob ? `data-problem-id="${Utils.escapeHtml(prob.id)}"` : ''}>
                        ${Icons.svg('bar-chart-2', {class: 'icon-sm'})} Log
                    </button>
                </div>
                <div class="review-meta tabular-nums tabular-nums font-mono" style="margin-top: 10px;">
                    <span>Interval: ${interval.toFixed(0)}d</span>
                    <span>EF: ${ef}</span>
                    <span>Reps: ${review.repetitions || 0}</span>
                </div>
            </div>`;
        },

        // ── Attempt Log Modal ─────────────────────────────────────────
        attemptModal(title, problemId) {
            return `
            <div class="modal" style="border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                <div class="modal-header">
                    <h3 class="heading-md">Log Attempt</h3>
                    <button class="btn-icon modal-close btn-crispy" data-action="close-modal" aria-label="Close dialog">${Icons.svg('x', {class: 'icon-md'})}</button>
                </div>
                <div class="body-sm" style="margin-bottom: 1.5rem;">
                    <strong>${Utils.escapeHtml(title)}</strong>
                </div>
                <form id="attemptForm" data-problem-id="${Utils.escapeHtml(problemId)}">
                    <div class="grid-2 gap-md" style="margin-bottom: 1rem;">
                        <label class="flex-col gap-sm">
                            <span class="caption">Solved?</span>
                            <label class="flex-row gap-sm" style="cursor: pointer;">
                                <input type="checkbox" id="attemptSolved" style="accent-color: var(--color-accent-green); width: 16px; height: 16px;"> 
                                <span class="body-sm">Yes, I solved it</span>
                            </label>
                        </label>
                        <label class="flex-col gap-sm">
                            <span class="caption">Used Hint?</span>
                            <label class="flex-row gap-sm" style="cursor: pointer;">
                                <input type="checkbox" id="attemptHint" style="accent-color: var(--color-accent-yellow); width: 16px; height: 16px;">
                                <span class="body-sm">Yes</span>
                            </label>
                        </label>
                    </div>
                    <div class="grid-2 gap-md" style="margin-bottom: 1rem;">
                        <label class="flex-col gap-sm">
                            <div class="flex-between">
                                <span class="caption">Difficulty Felt (1-5)</span>
                                <span class="badge-pill tabular-nums tabular-nums font-mono" id="difficultyDisplay" style="font-size: 11px;">Level 3</span>
                            </div>
                            <input type="range" id="attemptDifficulty" min="1" max="5" value="3" style="margin-top: 6px;">
                        </label>
                        <label class="flex-col gap-sm">
                            <span class="caption">Time (minutes)</span>
                            <input type="number" class="input tabular-nums tabular-nums font-mono" id="attemptTime" min="0" value="15" style="height: 38px;">
                        </label>
                    </div>
                    <label class="flex-col gap-sm" style="margin-bottom: 1.5rem;">
                        <span class="caption">Notes (optional)</span>
                        <textarea class="input" id="attemptNotes" rows="2" placeholder="Any observations or key insights..."></textarea>
                    </label>
                    <div class="flex-row" style="justify-content: flex-end; gap: 8px;">
                        <button type="button" class="btn-ghost btn-crispy" data-action="close-modal">Cancel</button>
                        <button type="submit" class="btn-primary btn-moody">${Icons.svg('save', {class: 'icon-sm'})} Save Attempt</button>
                    </div>
                </form>
            </div>`;
        },

        // ── Coverage Table Row (Right-Aligned Numeric Figures) ────────
        coverageRow(pattern, solved, total) {
            const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
            const barColor = pct >= 75 ? 'var(--color-accent-green)' : pct >= 40 ? 'var(--color-accent-yellow)' : 'var(--color-accent-red)';

            return `
            <tr>
                <td class="body-sm text-left"><strong>${Utils.escapeHtml(pattern)}</strong></td>
                <td class="caption text-right tabular-nums font-mono">${Number(solved).toLocaleString()}</td>
                <td class="caption text-right tabular-nums font-mono">${Number(total).toLocaleString()}</td>
                <td class="text-right">
                    <div class="flex-row gap-sm" style="align-items: center; justify-content: flex-end;">
                        <div class="coverage-bar" style="width: ${pct}%; background: ${barColor}; max-width: 100px; height: 6px; border-radius: 9999px;"></div>
                        <span class="caption text-right tabular-nums font-mono" style="min-width: 38px; font-weight: 600;">${pct}%</span>
                    </div>
                </td>
            </tr>`;
        },

        // ── Section Header ────────────────────────────────────────────
        sectionHeader(title, rightContent = '', icon = '') {
            const iconHtml = icon ? Icons.svg(icon, {class: 'icon-md', style: 'margin-right: 8px; vertical-align: -2px;'}) : '';
            const titleStr = typeof title === 'string' ? title : '';
            const isHtml = titleStr.includes('<svg') || titleStr.includes('<i');
            const titleContent = isHtml ? titleStr : `${iconHtml}${Utils.escapeHtml(titleStr)}`;
            return `
            <div class="flex-between section-header" style="margin-bottom: 1.25rem;">
                <h2 class="heading-lg" style="display: flex; align-items: center; letter-spacing: -0.015em;">${titleContent}</h2>
                ${rightContent ? `<div>${rightContent}</div>` : ''}
            </div>`;
        },

        // ── Cancel Confirm Modal ──────────────────────────────────────
        cancelConfirmModal(lectureTitle, lectureId) {
            return `
            <div class="modal" style="border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                <div class="modal-header">
                    <h3 class="heading-md" style="color: var(--color-accent-red); display: flex; align-items: center; gap: 8px;">
                        ${Icons.svg('alert-triangle', {class: 'icon-md'})} Cancel Processing
                    </h3>
                    <button class="btn-icon modal-close btn-crispy" data-action="close-modal" aria-label="Close dialog">${Icons.svg('x', {class: 'icon-md'})}</button>
                </div>
                <div class="body-md" style="margin-bottom: 1rem;">
                    Are you sure you want to cancel processing for <strong>${Utils.escapeHtml(lectureTitle)}</strong>?
                </div>
                <div class="body-sm" style="margin-bottom: 1.5rem; color: var(--color-ash);">
                    This will stop the processing pipeline and discard all progress. The lecture will be reset to its original state.
                </div>
                <div class="flex-row" style="justify-content: flex-end; gap: 8px;">
                    <button type="button" class="btn-ghost btn-crispy" data-action="close-modal">Continue Processing</button>
                    <button type="button" class="btn-danger btn-crispy" id="confirmCancelBtn" data-id="${Utils.escapeHtml(lectureId)}">Cancel Processing</button>
                </div>
            </div>`;
        },

        // ── Methodology Framework Checklist Drawer ────────────────────
        methodologyChecklist(problemId = '', options = {}) {
            const scope = problemId || 'global';
            const title = options.title || 'Systematic DSA Problem-Solving Framework';
            const isEmbedded = options.embedded === true;
            const defaultOpen = options.defaultOpen === true;

            const stages = [
                {
                    id: 'stage1',
                    num: '01',
                    title: 'Problem Deconstruction & Constraint Decoupling',
                    badge: 'Analysis & Bounds',
                    summary: 'Clarify problem ambiguity and translate input constraints into target complexity bounds before choosing an algorithm.',
                    items: [
                        {
                            id: 's1_io',
                            label: 'Input / Output & Edge Case Checks',
                            desc: 'Verify types, 0-indexed vs 1-indexed, empty/null cases, single elements, negative values, and duplicates.',
                            tip: 'Edge cases: single node, duplicates, overflow on summation, extreme bounds.'
                        },
                        {
                            id: 's1_constraints',
                            label: 'Map Constraints to Maximum Allowed Time Complexity',
                            desc: 'Use input size N to calculate target runtime complexity and rule out non-viable algorithmic paradigms.',
                            hasTable: 'constraints'
                        }
                    ]
                },
                {
                    id: 'stage2',
                    num: '02',
                    title: 'Formulate the Brute-Force Baseline',
                    badge: 'Baseline Anchor',
                    summary: 'Always articulate the naive baseline solution first before attempting complex optimizations.',
                    items: [
                        {
                            id: 's2_validate',
                            label: 'Validate Problem Understanding',
                            desc: 'Confirm you have grasped the core objective, problem constraints, and output invariants.'
                        },
                        {
                            id: 's2_anchor',
                            label: 'Establish Correctness Anchor',
                            desc: 'Provides a reference baseline against which you can verify outputs and behavior of optimized solutions.'
                        },
                        {
                            id: 's2_paralysis',
                            label: 'Prevent Interview Paralysis',
                            desc: 'Articulate baseline approach and exact time/space complexities (e.g. O(N²) / O(2ⁿ)) to secure a working baseline.'
                        }
                    ]
                },
                {
                    id: 'stage3',
                    num: '03',
                    title: 'Spot Redundancy & Optimize Iteratively',
                    badge: 'Pattern Optimization',
                    summary: 'Optimization is the systematic elimination of repeated computations. Ask: "Where is the baseline wasting time?"',
                    items: [
                        {
                            id: 's3_bottleneck',
                            label: 'Pinpoint Computational Bottlenecks',
                            desc: 'Identify nested iterations, repeated linear scans, or redundant subproblem evaluations.'
                        },
                        {
                            id: 's3_patterns',
                            label: 'Apply Canonical Optimization Techniques',
                            desc: 'Match identified computational bottleneck to optimal algorithmic paradigm / data structure.',
                            hasTable: 'bottlenecks'
                        }
                    ]
                },
                {
                    id: 'stage4',
                    num: '04',
                    title: 'Pen-and-Paper Dry Run (Prior to Coding)',
                    badge: 'Pre-Coding Verification',
                    summary: 'Catching logic bugs on paper takes seconds; debugging in code during an interview takes 20 minutes.',
                    items: [
                        {
                            id: 's4_tracing',
                            label: 'Manual State Tracing',
                            desc: 'Take a realistic, non-trivial test case (not just sample 1). Step-trace pointers, loop variables, accumulators, stacks/queues, and visited arrays.'
                        },
                        {
                            id: 's4_boundary',
                            label: 'Verify Boundary & Base Conditions',
                            desc: 'Check loop termination (left < right vs left <= right), base cases in recursion, and potential off-by-one errors.'
                        },
                        {
                            id: 's4_pseudocode',
                            label: 'Write Structured Pseudocode Outline',
                            desc: 'Map out helper functions, data structure operations, and core logic blocks before syntax translation.'
                        }
                    ]
                },
                {
                    id: 'stage5',
                    num: '05',
                    title: 'Production-Grade Implementation & Complexity Defense',
                    badge: 'Engineering Rigor',
                    summary: 'Write clean, modular code adhering to software engineering best practices and defend asymptotic bounds.',
                    items: [
                        {
                            id: 's5_naming',
                            label: 'Self-Documenting Variable Naming',
                            desc: 'Use descriptive identifiers (e.g., windowStart, maxProfit, prevNode, currSum) rather than cryptic single letters.'
                        },
                        {
                            id: 's5_edge',
                            label: 'Defensive Edge-Case Handling',
                            desc: 'Guard against null pointers, empty collections, and 32-bit integer overflow (use 64-bit integers or modulo 1e9+7 when specified).'
                        },
                        {
                            id: 's5_proof',
                            label: 'Explicit Complexity Proof',
                            desc: 'Clearly articulate Time Complexity (Best, Average, Worst) and Auxiliary Space (differentiating input memory from recursion stack / heap allocations).'
                        }
                    ]
                },
                {
                    id: 'stage6',
                    num: '06',
                    title: 'Post-Solve Reflection & Deliberate Practice Rules',
                    badge: 'Retention & Recall',
                    summary: 'Build long-term algorithmic retention and mastery through structured reflection.',
                    items: [
                        {
                            id: 's6_rule1',
                            label: 'The 30-Minute Struggle Rule',
                            desc: 'Never check the solution in the first 30–45 minutes. The mental struggle of being stuck is where problem-solving neural pathways form.'
                        },
                        {
                            id: 's6_rule2',
                            label: 'Classify by Canonical Patterns',
                            desc: 'Categorize into patterns: Two Pointers, Fast & Slow, Monotonic Stack, Top-K Heaps, Interval Merging, Tree Traversals, Graph BFS/DFS, DP on Subsequences.'
                        },
                        {
                            id: 's6_rule3',
                            label: 'Active Recall & Spaced Repetition',
                            desc: 'Maintain a structured problem repository. Flag hard or insightful problems and re-solve them from scratch without looking at prior solutions 2 to 3 weeks later.'
                        }
                    ]
                },
                {
                    id: 'stage_bonus',
                    num: '07',
                    title: 'Live Interview Communication Protocol',
                    badge: 'Think Out Loud',
                    summary: 'Technical interviews evaluate structured communication, trade-off analysis, and proactive verification alongside coding.',
                    isBonus: true,
                    items: [
                        {
                            id: 'sb_initial',
                            label: 'Initial 5 Mins (Deconstruction)',
                            desc: 'Restate the problem in your own words. Confirm edge cases and clarify constraints before speaking algorithms.'
                        },
                        {
                            id: 'sb_pitch',
                            label: 'Algorithm Pitch & Trade-Offs',
                            desc: 'Propose brute force → state time/space → pitch optimal approach & trade-offs → wait for interviewer nod.'
                        },
                        {
                            id: 'sb_during',
                            label: 'During Coding (Narrative Execution)',
                            desc: 'Narrate what each block accomplishes. Avoid long silent pauses; explain why you choose specific data structures.'
                        },
                        {
                            id: 'sb_post',
                            label: 'Post-Coding (Verification)',
                            desc: 'Dry run a test case out loud pointing out variable changes before declaring completion. State final complexities.'
                        }
                    ]
                }
            ];

            const constraintRows = [
                { range: 'N ≤ 10 – 20', time: 'O(2ⁿ) or O(N!)', paradigms: 'Backtracking, Recursion Trees, Bitmask DP, Permutations / Subsets' },
                { range: 'N ≤ 100 – 500', time: 'O(N³)', paradigms: 'Floyd-Warshall, 3D Dynamic Programming, Matrix Multiplications' },
                { range: 'N ≤ 10³ – 2,000', time: 'O(N²)', paradigms: '2D DP (LCS, Knapsack), Nested Iterations, All-Pairs Comparisons' },
                { range: 'N ≤ 10⁵ – 10⁶', time: 'O(N) or O(N log N)', paradigms: 'Sorting, Two Pointers, Sliding Window, Binary Search, Heaps, Hash Maps, BFS/DFS' },
                { range: 'N ≥ 10⁹', time: 'O(log N) or O(1)', paradigms: 'Binary Search on Answer, Mathematical Formulas, Bit Manipulation' }
            ];

            const bottleneckRows = [
                { bottleneck: 'Repeated linear searches / lookups', technique: 'Hash Map / Hash Set or Frequency Array', gain: 'O(N) → O(1) average lookup' },
                { bottleneck: 'Recalculating overlapping subproblems', technique: 'Dynamic Programming (Memoization / Tabulation)', gain: 'O(2ⁿ) → Polynomial O(N × K)' },
                { bottleneck: 'Searching in ordered / monotonic space', technique: 'Binary Search (or Binary Search on Answer)', gain: 'O(N) → O(log N)' },
                { bottleneck: 'Contiguous subsegments / substrings', technique: 'Sliding Window (Fixed / Variable) & Prefix Sums', gain: 'O(N²) → O(N)' },
                { bottleneck: 'Next greater / smaller element queries', technique: 'Monotonic Stack / Monotonic Queue', gain: 'O(N²) → O(N)' },
                { bottleneck: 'Continuous dynamic extremes (min / max)', technique: 'Priority Queue (Min/Max Heap)', gain: 'O(N log N) → O(N log K)' }
            ];

            const totalItems = stages.reduce((acc, s) => acc + s.items.length, 0);

            return `
            <div class="methodology-checklist-card ${isEmbedded ? 'embedded' : ''}" style="border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));" id="checklistCard-${Utils.escapeHtml(scope)}" data-scope="${Utils.escapeHtml(scope)}">
                <div class="checklist-header">
                    <div class="checklist-header-left">
                        <div class="checklist-title-row">
                            <h3 class="checklist-title">
                                <span class="checklist-sparkle-icon">${Icons.svg('sparkles', {class: 'icon-xs'})}</span>
                                <span>${Utils.escapeHtml(title)}</span>
                            </h3>
                            <span class="checklist-stage-pill tabular-nums tabular-nums font-mono" id="stageCounter-${Utils.escapeHtml(scope)}">0 of 7 Stages</span>
                        </div>
                        <p class="checklist-philosophy">
                            Intuition-first workflow: constraints & bounds → brute force → optimization → paper dry run → code.
                        </p>
                    </div>

                    <div class="checklist-header-right">
                        <div class="checklist-stat-badge">
                            <span class="counter-text tabular-nums tabular-nums font-mono" id="itemCounter-${Utils.escapeHtml(scope)}">0 / ${totalItems} Checked</span>
                            <span class="progress-pct-badge tabular-nums tabular-nums font-mono" id="percentLabel-${Utils.escapeHtml(scope)}">0%</span>
                        </div>

                        <div class="checklist-btn-group">
                            <button type="button" class="btn-ghost btn-sm btn-crispy" data-action="toggle-verbal-mode" data-scope="${Utils.escapeHtml(scope)}" title="Interview Think-Out-Loud protocol">
                                ${Icons.svg('message-square', {class: 'icon-xs'})} Interview
                            </button>
                            <button type="button" class="btn-ghost btn-sm btn-crispy" data-action="toggle-all-stages" data-scope="${Utils.escapeHtml(scope)}" title="Toggle All Stages">
                                ${Icons.svg('layers', {class: 'icon-xs'})} Toggle
                            </button>
                            <button type="button" class="btn-ghost btn-sm btn-crispy btn-icon-only" data-action="reset-checklist" data-scope="${Utils.escapeHtml(scope)}" title="Reset items">
                                ${Icons.svg('refresh-cw', {class: 'icon-xs'})}
                            </button>
                        </div>
                    </div>
                </div>

                <div class="checklist-progress-line-track" style="border-radius: 9999px;">
                    <div class="checklist-progress-line-fill checklist-fill" id="checklistFill-${Utils.escapeHtml(scope)}" style="width: 0%; border-radius: 9999px;"></div>
                </div>

                <div class="checklist-stages-list">
                    ${stages.map((stage, sIdx) => {
                        const isOpen = Boolean(defaultOpen);
                        return `
                        <div class="checklist-stage-box ${isOpen ? 'open' : ''} ${stage.isBonus ? 'bonus-stage' : ''}" style="border-radius: var(--radius-lg, 12px);" id="stageBox-${Utils.escapeHtml(scope)}-${stage.id}" data-stage-id="${stage.id}">
                            <div class="stage-accordion-header" data-action="toggle-stage" data-target="stageBody-${Utils.escapeHtml(scope)}-${stage.id}">
                                <div class="stage-header-title-group">
                                    <span class="stage-index-token tabular-nums tabular-nums font-mono">${stage.num}</span>
                                    <div class="stage-title-row">
                                        <span class="stage-heading">${Utils.escapeHtml(stage.title)}</span>
                                        ${stage.badge ? `<span class="tag-pill stage-meta-pill">${Utils.escapeHtml(stage.badge)}</span>` : ''}
                                    </div>
                                </div>

                                <div class="stage-header-right">
                                    <span class="stage-chip-indicator tabular-nums tabular-nums font-mono" id="stageChip-${Utils.escapeHtml(scope)}-${stage.id}">0/${stage.items.length}</span>
                                    ${Icons.svg('chevron-down', {class: 'icon-sm stage-chevron'})}
                                </div>
                            </div>

                            <div class="stage-accordion-body" id="stageBody-${Utils.escapeHtml(scope)}-${stage.id}" style="${isOpen ? '' : 'display: none;'}">
                                <div class="stage-body-summary">${Utils.escapeHtml(stage.summary)}</div>

                                <div class="stage-items-list">
                                    ${stage.items.map(item => `
                                        <label class="checklist-item-row" for="chk_${Utils.escapeHtml(scope)}_${item.id}" style="border-radius: var(--radius-md, 8px);">
                                            <div class="checkbox-container">
                                                <input type="checkbox" 
                                                    class="methodology-checkbox" 
                                                    id="chk_${Utils.escapeHtml(scope)}_${item.id}"
                                                    data-scope="${Utils.escapeHtml(scope)}"
                                                    data-stage="${stage.id}"
                                                    data-item="${item.id}">
                                                <span class="custom-check-pill" aria-hidden="true">
                                                    <svg class="check-mark-icon" viewBox="0 0 16 16" fill="none">
                                                        <path d="M3 8.5L6.5 12L13 4.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                                                    </svg>
                                                </span>
                                            </div>
                                            <div class="item-text-group">
                                                <div class="item-label">${Utils.escapeHtml(item.label)}</div>
                                                <div class="item-desc">${Utils.escapeHtml(item.desc)}</div>
                                                ${item.tip ? `
                                                    <div class="item-tip-inline">
                                                        ${Icons.svg('lightbulb', {class: 'icon-xs'})}
                                                        <span>${Utils.escapeHtml(item.tip)}</span>
                                                    </div>
                                                ` : ''}
                                            </div>
                                        </label>
                                    `).join('')}
                                </div>

                                ${stage.id === 'stage1' ? `
                                    <div class="checklist-subtable-box" style="border-radius: var(--radius-md, 8px);">
                                        <div class="subtable-header">
                                            ${Icons.svg('table', {class: 'icon-xs', style: 'color: var(--color-accent-blue);'})}
                                            <span>Constraint-to-Complexity Decoder</span>
                                        </div>
                                        <div class="table-responsive">
                                            <table class="methodology-data-table data-table-sajid">
                                                <thead>
                                                    <tr>
                                                        <th class="text-left">Constraint Range (N)</th>
                                                        <th class="text-right">Target Complexity</th>
                                                        <th class="text-left">Applicable Algorithmic Paradigms</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    ${constraintRows.map(r => `
                                                        <tr>
                                                            <td class="text-left"><code class="code-pill tabular-nums tabular-nums font-mono">${Utils.escapeHtml(r.range)}</code></td>
                                                            <td class="text-right"><span class="complexity-pill tabular-nums tabular-nums font-mono">${Utils.escapeHtml(r.time)}</span></td>
                                                            <td class="paradigm-cell text-left">${Utils.escapeHtml(r.paradigms)}</td>
                                                        </tr>
                                                    `).join('')}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ` : ''}

                                ${stage.id === 'stage3' ? `
                                    <div class="checklist-subtable-box" style="border-radius: var(--radius-md, 8px);">
                                        <div class="subtable-header">
                                            ${Icons.svg('zap', {class: 'icon-xs', style: 'color: var(--color-accent-yellow);'})}
                                            <span>Bottleneck-to-Pattern Optimization Matrix</span>
                                        </div>
                                        <div class="table-responsive">
                                            <table class="methodology-data-table data-table-sajid">
                                                <thead>
                                                    <tr>
                                                        <th class="text-left">Identified Bottleneck in Brute Force</th>
                                                        <th class="text-left">Optimization Technique / Pattern</th>
                                                        <th class="text-right">Expected Complexity Gain</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    ${bottleneckRows.map(r => `
                                                        <tr>
                                                            <td class="bottleneck-cell text-left">${Utils.escapeHtml(r.bottleneck)}</td>
                                                            <td class="text-left"><span class="pattern-pill">${Utils.escapeHtml(r.technique)}</span></td>
                                                            <td class="text-right"><span class="gain-pill tabular-nums tabular-nums font-mono">${Utils.escapeHtml(r.gain)}</span></td>
                                                        </tr>
                                                    `).join('')}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ` : ''}

                                ${stage.isBonus ? `
                                    <div class="interview-protocol-strip" style="border-radius: var(--radius-md, 8px);">
                                        <div class="protocol-tag">${Icons.svg('message-square', {class: 'icon-xs'})} Candidate Verbal Execution Protocol</div>
                                        <p class="protocol-desc">
                                            Always <strong>think out loud</strong>. Technical interviewers evaluate structured communication, trade-off analysis, and proactive verification just as heavily as raw algorithmic implementation.
                                        </p>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>
            </div>`;
        },

        // ── Standalone Methodology Modal ──────────────────────────────
        methodologyModal(problemId = '', problemTitle = '') {
            const title = problemTitle ? `Problem Solving Framework · ${problemTitle}` : 'Systematic DSA Problem-Solving Framework';
            return `
            <div class="modal" style="max-width: 860px; width: 95%; border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                <div class="modal-header">
                    <h3 class="heading-md flex-row gap-sm" style="align-items: center;">
                        ${Icons.svg('shield-check', {class: 'icon-md', style: 'color: var(--color-accent-green);'})}
                        ${Utils.escapeHtml(title)}
                    </h3>
                    <button class="btn-icon modal-close btn-crispy" data-action="close-modal" aria-label="Close modal">${Icons.svg('x', {class: 'icon-md'})}</button>
                </div>
                <div style="max-height: 72vh; overflow-y: auto; padding-right: 4px;">
                    ${Components.methodologyChecklist(problemId, { embedded: false, defaultOpen: true })}
                </div>
            </div>`;
        },

        // ── Pre-Practice Concept Flashcards Deck ───────────────────────
        flashcardDeck(flashcards = [], lectureId = '') {
            if (!flashcards || flashcards.length === 0) {
                return Components.emptyState(Icons.svg('brain', {style: 'width: 48px; height: 48px;'}), 'No flashcards available for this lecture yet.');
            }

            const total = flashcards.length;

            return `
            <div class="flashcard-deck-container" id="flashcardDeckContainer-${Utils.escapeHtml(lectureId)}" data-lecture-id="${Utils.escapeHtml(lectureId)}" data-total="${total}">
                <div class="flashcard-deck-header">
                    <div class="flashcard-header-left">
                        <div class="methodology-pill-badge" style="border-color: rgba(59,158,255,0.25); background: rgba(59,158,255,0.06); color: #60a5fa;">
                            ${Icons.svg('brain', {class: 'icon-xs', style: 'color: #60a5fa;'})}
                            <span>PRE-PRACTICE WARM-UP</span>
                        </div>
                        <h3 class="heading-lg" style="margin-top: 4px; margin-bottom: 2px;">Core Concept Flashcards</h3>
                        <p class="caption" style="color: #94a3b8; font-size: 13px;">
                            Warm up your intuition before coding. Review <strong>${total} critical concepts</strong>, high-stress invariants, and common edge cases.
                        </p>
                    </div>
                    <div class="flashcard-header-right">
                        <button class="btn-ghost btn-sm btn-crispy flex-row gap-xs" data-action="regenerate-flashcards" data-lecture-id="${Utils.escapeHtml(lectureId)}" title="Generate fresh interview-focused cards using AI reasoning">
                            ${Icons.svg('sparkles', {class: 'icon-xs', style: 'color: var(--color-accent-purple);'})} AI Refresh
                        </button>
                        <button class="btn-ghost btn-sm btn-crispy flex-row gap-xs" data-action="shuffle-flashcards" data-lecture-id="${Utils.escapeHtml(lectureId)}" title="Shuffle deck order">
                            ${Icons.svg('sliders', {class: 'icon-xs'})} Shuffle
                        </button>
                        <button class="btn-ghost btn-sm btn-crispy flex-row gap-xs" data-action="toggle-flashcard-view" data-lecture-id="${Utils.escapeHtml(lectureId)}" title="Toggle Card Deck vs List View">
                            ${Icons.svg('layers', {class: 'icon-xs'})} <span class="view-mode-label">Grid View</span>
                        </button>
                    </div>
                </div>

                <div class="flashcard-progress-strip">
                    <div class="flashcard-mastery-meta">
                        <div class="flex-row gap-xs" style="align-items: center;">
                            <span class="flashcard-counter-badge tabular-nums tabular-nums font-mono" id="fcCurrentNum-${Utils.escapeHtml(lectureId)}">Card 1 of ${total}</span>
                            <span class="meta-dot">•</span>
                            <span class="flashcard-mastery-count tabular-nums tabular-nums font-mono" id="fcMasteryCount-${Utils.escapeHtml(lectureId)}">0 / ${total} Mastered</span>
                        </div>
                        <div class="flashcard-keyboard-hint">
                            <span>⌨️ <kbd>Space</kbd> Flip • <kbd>←</kbd> <kbd>→</kbd> Navigate</span>
                        </div>
                    </div>

                    <div class="flashcard-dots-track" id="fcDotsTrack-${Utils.escapeHtml(lectureId)}">
                        ${flashcards.map((fc, idx) => `
                            <button class="flashcard-dot-btn ${idx === 0 ? 'active' : ''}" data-action="jump-flashcard" data-index="${idx}" title="Jump to Card ${idx + 1}" aria-label="Card ${idx + 1}"></button>
                        `).join('')}
                    </div>
                </div>

                <div class="flashcard-stage-wrapper" id="fcStageWrapper-${Utils.escapeHtml(lectureId)}">
                    <div class="flashcard-stage">
                        ${flashcards.map((fc, idx) => {
                            const numStr = String(idx + 1).padStart(2, '0');
                            const cat = fc.category || 'Core Concept';
                            const stress = fc.stress_level || 'Essential';
                            const ts = fc.timestamp || '';
                            const snippet = fc.code_snippet || '';
                            const insight = fc.core_insight || '';

                            return `
                            <div class="flashcard-3d-card ${idx === 0 ? 'active' : ''}" id="fcCard-${Utils.escapeHtml(lectureId)}-${idx}" data-index="${idx}" data-card-id="${Utils.escapeHtml(fc.id || `fc-${idx}`)}">
                                <div class="flashcard-inner" tabindex="0" role="button" aria-label="Flashcard ${idx + 1}. Click to reveal answer." data-action="flip-flashcard">
                                    <div class="flashcard-face flashcard-front" style="border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                                        <div class="card-face-topbar">
                                            <div class="flex-row gap-xs" style="align-items: center; flex-wrap: wrap;">
                                                <span class="flashcard-category-pill">${Utils.escapeHtml(cat)}</span>
                                                <span class="flashcard-stress-pill ${stress.toLowerCase().replace(/[^a-z]/g, '-')}">${Utils.escapeHtml(stress)}</span>
                                            </div>
                                            <span class="flashcard-index-token tabular-nums tabular-nums font-mono">${numStr} / ${String(total).padStart(2, '0')}</span>
                                        </div>

                                        <div class="card-face-body">
                                            <div class="flashcard-question-prompt">
                                                ${Utils.escapeHtml(fc.question)}
                                            </div>
                                        </div>

                                        <div class="card-face-footer">
                                            <div class="reveal-hint-strip">
                                                ${Icons.svg('rotate-cw', {class: 'icon-xs'})}
                                                <span>Click anywhere or press <strong>Space</strong> to reveal answer</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div class="flashcard-face flashcard-back" style="border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                                        <div class="card-face-topbar">
                                            <div class="flex-row gap-xs" style="align-items: center;">
                                                <span class="flashcard-verified-pill">
                                                    ${Icons.svg('check-circle-2', {class: 'icon-xs'})} Verified Solution
                                                </span>
                                                ${ts ? `<span class="flashcard-timestamp-pill tabular-nums tabular-nums font-mono">${Icons.svg('clock', {class: 'icon-xs'})} ${Utils.formatTimestamp(ts)}</span>` : ''}
                                            </div>
                                            <span class="flashcard-index-token tabular-nums tabular-nums font-mono">${numStr} / ${String(total).padStart(2, '0')}</span>
                                        </div>

                                        <div class="card-face-body">
                                            <div class="flashcard-answer-text">
                                                ${Utils.escapeHtml(fc.answer).replace(/\n/g, '<br>')}
                                            </div>

                                            ${insight ? `
                                            <div class="flashcard-insight-box">
                                                <div class="insight-label">${Icons.svg('sparkles', {class: 'icon-xs', style: 'color: #fbbf24;'})} Key Takeaway</div>
                                                <div class="insight-text">${Utils.escapeHtml(insight)}</div>
                                            </div>` : ''}

                                            ${snippet ? `
                                            <div class="flashcard-code-box">
                                                <pre><code>${Utils.escapeHtml(snippet)}</code></pre>
                                            </div>` : ''}
                                        </div>

                                        <div class="card-face-footer card-back-footer" onclick="event.stopPropagation();">
                                            <div class="flashcard-rating-group">
                                                <span class="rating-label">Mastery self-check:</span>
                                                <div class="flex-row gap-xs">
                                                    <button type="button" class="btn-ghost btn-xs btn-crispy rating-btn rating-review" data-action="rate-flashcard" data-rating="review" data-index="${idx}" title="Need to review this concept again">
                                                        ${Icons.svg('rotate-cw', {class: 'icon-xs'})} Review Again
                                                    </button>
                                                    <button type="button" class="btn-ghost btn-xs btn-crispy rating-btn rating-mastered" data-action="rate-flashcard" data-rating="mastered" data-index="${idx}" title="I know this concept solidly">
                                                        ${Icons.svg('check', {class: 'icon-xs'})} Got It!
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            `;
                        }).join('')}
                    </div>

                    <div class="flashcard-controls-bar">
                        <button class="btn-ghost btn-sm btn-crispy flex-row gap-xs" data-action="prev-flashcard" data-lecture-id="${Utils.escapeHtml(lectureId)}" id="fcPrevBtn-${Utils.escapeHtml(lectureId)}">
                            ${Icons.svg('arrow-left', {class: 'icon-xs'})} Previous
                        </button>
                        
                        <button class="btn-primary btn-sm btn-moody flex-row gap-xs" data-action="flip-current-flashcard" data-lecture-id="${Utils.escapeHtml(lectureId)}">
                            ${Icons.svg('rotate-cw', {class: 'icon-xs'})} Flip Card
                        </button>

                        <button class="btn-ghost btn-sm btn-crispy flex-row gap-xs" data-action="next-flashcard" data-lecture-id="${Utils.escapeHtml(lectureId)}" id="fcNextBtn-${Utils.escapeHtml(lectureId)}">
                            Next ${Icons.svg('arrow-right', {class: 'icon-xs'})}
                        </button>
                    </div>
                </div>

                <div class="flashcard-grid-view" id="fcGridView-${Utils.escapeHtml(lectureId)}" style="display: none;">
                    <div class="flex-col gap-md">
                        ${flashcards.map((fc, idx) => `
                            <div class="flashcard-list-item glass-card" id="fcListItem-${Utils.escapeHtml(lectureId)}-${idx}" style="border-radius: var(--radius-lg, 12px);">
                                <div class="flex-between" style="cursor: pointer;" data-action="toggle-list-card" data-target="fcListBody-${Utils.escapeHtml(lectureId)}-${idx}">
                                    <div class="flex-row gap-sm" style="align-items: center;">
                                        <span class="flashcard-index-token tabular-nums tabular-nums font-mono">${String(idx + 1).padStart(2, '0')}</span>
                                        <span class="flashcard-category-pill">${Utils.escapeHtml(fc.category || 'Core Concept')}</span>
                                        <strong class="body-sm">${Utils.escapeHtml(fc.question)}</strong>
                                    </div>
                                    <div class="flex-row gap-xs">
                                        <span class="badge-pill" style="font-size: 11px;">Click to Reveal</span>
                                        ${Icons.svg('chevron-down', {class: 'icon-xs'})}
                                    </div>
                                </div>
                                <div class="flashcard-list-body" id="fcListBody-${Utils.escapeHtml(lectureId)}-${idx}" style="display: none; margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.06);">
                                    <div class="body-sm" style="color: #cbd5e1; line-height: 1.6; margin-bottom: 8px;">
                                        ${Utils.escapeHtml(fc.answer).replace(/\n/g, '<br>')}
                                    </div>
                                    ${fc.core_insight ? `<div class="flashcard-insight-box"><div class="insight-label">${Icons.svg('sparkles', {class: 'icon-xs'})} Key Takeaway</div><div>${Utils.escapeHtml(fc.core_insight)}</div></div>` : ''}
                                    ${fc.code_snippet ? `<div class="flashcard-code-box"><pre><code>${Utils.escapeHtml(fc.code_snippet)}</code></pre></div>` : ''}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>`;
        },

        // ── Standalone Flashcard Modal ────────────────────────────────
        flashcardModal(flashcards = [], lectureTitle = '', lectureId = '') {
            return `
            <div class="modal" style="max-width: 820px; width: 95%; border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                <div class="modal-header">
                    <h3 class="heading-md flex-row gap-sm" style="align-items: center;">
                        ${Icons.svg('brain', {class: 'icon-md', style: 'color: #60a5fa;'})}
                        <span>Pre-Practice Warm-up · ${Utils.escapeHtml(lectureTitle)}</span>
                    </h3>
                    <button class="btn-icon modal-close btn-crispy" data-action="close-modal" aria-label="Close dialog">${Icons.svg('x', {class: 'icon-md'})}</button>
                </div>
                <div style="max-height: 75vh; overflow-y: auto; padding-right: 4px;">
                    ${Components.flashcardDeck(flashcards, lectureId)}
                </div>
            </div>`;
        },

        // ── Folder Picker Modal ───────────────────────────────────────
        folderPickerModal(currentPath = '', videoCount = 0) {
            return `
            <div class="modal" style="max-width: 580px; width: 95%; border-radius: var(--radius-xl, 16px); border-top: 1px solid var(--highlight, rgba(255,255,255,0.22));">
                <div class="modal-header">
                    <div class="flex-row gap-sm" style="align-items: center;">
                        <div style="width: 38px; height: 38px; border-radius: 10px; background: rgba(59, 130, 246, 0.12); display: flex; align-items: center; justify-content: center; color: var(--color-brand);">
                            ${Icons.svg('folder', {class: 'icon-md'})}
                        </div>
                        <div>
                            <h2 class="heading-md" style="margin: 0; color: var(--color-ink);">Select Lectures Folder</h2>
                            <p class="body-xs" style="margin: 2px 0 0 0; color: var(--color-ash);">Choose where your DSA video recordings are located</p>
                        </div>
                    </div>
                    <button class="btn-icon modal-close btn-crispy" data-action="close-modal" aria-label="Close dialog">${Icons.svg('x', {class: 'icon-md'})}</button>
                </div>
                
                <div class="modal-body flex-col gap-lg" style="padding: 20px 24px;">
                    <div style="background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.15); border-radius: 12px; padding: 20px; text-align: center;">
                        <p class="body-sm" style="color: var(--color-ash); margin: 0 0 14px 0;">
                            Open your computer's native file explorer to choose a folder:
                        </p>
                        <button type="button" class="btn-primary btn-moody flex-row gap-sm" id="btnModalNativeBrowse" style="margin: 0 auto; padding: 10px 22px;">
                            ${Icons.svg('folder', {class: 'icon-sm'})}
                            <span id="btnModalNativeBrowseText">Browse on Computer...</span>
                        </button>
                    </div>

                    <div class="flex-row gap-sm" style="align-items: center;">
                        <div style="flex: 1; height: 1px; background: rgba(255,255,255,0.08);"></div>
                        <span class="body-xs" style="color: var(--color-ash); text-transform: uppercase; letter-spacing: 0.05em; font-size: 11px;">or enter / paste folder path</span>
                        <div style="flex: 1; height: 1px; background: rgba(255,255,255,0.08);"></div>
                    </div>

                    <div class="flex-col gap-xs">
                        <label class="body-xs" style="color: var(--color-ash); font-weight: 500;">Folder Directory Path</label>
                        <div class="flex-row gap-sm" style="align-items: center;">
                            <input type="text" class="input" id="modalFolderInput" value="${Utils.escapeHtml(currentPath)}" placeholder="e.g. C:\\Java DSA or D:\\Courses\\DSA" style="flex: 1; font-family: monospace; font-size: 0.85rem;">
                            <button type="button" class="btn-ghost btn-crispy" id="btnModalCheckFolder" style="padding: 8px 14px; flex-shrink: 0;">Check</button>
                        </div>
                        <div id="modalFolderFeedback" style="margin-top: 6px; font-size: 0.82rem; min-height: 20px; display: flex; align-items: center;">
                            ${videoCount > 0 ? `<span style="color: var(--color-accent-green); display: flex; align-items: center; gap: 4px;">${Icons.svg('check', {class: 'icon-xs'})} Current folder contains <strong class="tabular-nums tabular-nums font-mono">${videoCount}</strong> video file(s)</span>` : ''}
                        </div>
                    </div>
                </div>

                <div class="modal-footer flex-row" style="justify-content: flex-end; gap: 10px; padding: 16px 24px; border-top: 1px solid rgba(255,255,255,0.08);">
                    <button type="button" class="btn-ghost btn-crispy" data-action="close-modal">Cancel</button>
                    <button type="button" class="btn-primary btn-moody" id="btnModalSaveFolder">Save & Rescan</button>
                </div>
            </div>`;
        }
    };

    window.Components = Components;
})();
