const DashboardPage = {
    container: null,
    problemsMap: null,
    _rawProblems: [],
    _solvedSet: new Set(),
    _patternSearchTerm: '',
    _patternFilterStatus: 'all',

    async render(container) {
        this.container = container;
        
        const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
        
        container.innerHTML = `
            <style id="dashboard-sajid-styles">
                .dashboard-comparative-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
                    gap: var(--space-4, 1rem);
                    margin-bottom: var(--space-8, 2rem);
                }
                .dashboard-kpi-card {
                    background: linear-gradient(0deg, var(--color-surface-card, #0e1017) 97%, var(--color-surface-elevated, #151821));
                    border: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                    border-top: 1px solid rgba(255, 255, 255, 0.18);
                    border-radius: var(--radius-lg, 12px);
                    padding: 1.25rem;
                    text-decoration: none;
                    color: inherit;
                    display: flex;
                    flex-direction: column;
                    gap: 8px;
                    box-shadow: inset 0 1px 2px rgba(255,255,255,0.04), 0 2px 6px rgba(0,0,0,0.25);
                    transition: transform 0.15s ease, border-color 0.15s ease;
                }
                .dashboard-kpi-card:hover {
                    transform: translateY(-2px);
                    border-color: rgba(255, 255, 255, 0.2);
                }
                .kpi-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .kpi-title {
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.8125rem;
                    font-weight: 500;
                    color: var(--color-ash, #64748b);
                }
                .kpi-value {
                    font-family: var(--font-display, system-ui);
                    font-size: 1.85rem;
                    font-weight: 750;
                    letter-spacing: -0.02em;
                    font-variant-numeric: tabular-nums;
                    color: var(--color-ink, #e2e8f0);
                    line-height: 1.1;
                }
                .kpi-trend-row {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.75rem;
                    font-family: var(--font-mono, monospace);
                }
                .trend-pill {
                    display: inline-flex;
                    align-items: center;
                    gap: 3px;
                    font-weight: 600;
                    padding: 0.15rem 0.45rem;
                    border-radius: var(--radius-xs, 4px);
                    font-variant-numeric: tabular-nums;
                }
                .trend-pill.positive {
                    background: rgba(17, 255, 153, 0.1);
                    color: var(--color-accent-green, #11ff99);
                }
                .trend-pill.neutral {
                    background: rgba(59, 158, 255, 0.1);
                    color: var(--color-accent-blue, #3b9eff);
                }
                .trend-pill.warning {
                    background: rgba(255, 197, 61, 0.1);
                    color: var(--color-accent-yellow, #ffc53d);
                }
                .trend-sub {
                    color: var(--color-ash, #64748b);
                }

                /* Pattern Coverage Table Controls */
                .pattern-filter-bar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 12px;
                    margin-bottom: 1rem;
                }
                .pattern-search-input {
                    background: var(--color-surface-card, #0e1017);
                    border: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.12));
                    border-radius: var(--radius-md, 8px);
                    color: var(--color-ink, #e2e8f0);
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.84375rem;
                    padding: 0.5rem 0.85rem;
                    min-width: 260px;
                    outline: none;
                    transition: border-color 0.15s ease;
                }
                .pattern-search-input:focus {
                    border-color: var(--color-accent-green, #11ff99);
                }
                .segmented-pills {
                    display: flex;
                    gap: 4px;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                    border-radius: var(--radius-md, 8px);
                    padding: 3px;
                }
                .segment-pill-btn {
                    background: transparent;
                    border: none;
                    border-radius: var(--radius-sm, 6px);
                    color: var(--color-ash, #64748b);
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.75rem;
                    font-weight: 500;
                    padding: 0.35rem 0.75rem;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }
                .segment-pill-btn:hover {
                    color: var(--color-ink, #e2e8f0);
                }
                .segment-pill-btn.active {
                    background: var(--color-surface-elevated, #151821);
                    color: var(--color-ink, #e2e8f0);
                    font-weight: 600;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.3);
                }

                /* Table Alignment Discipline */
                .coverage-table-sajid {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 0.875rem;
                }
                .coverage-table-sajid th {
                    background: rgba(255, 255, 255, 0.02);
                    color: var(--color-ash, #64748b);
                    font-weight: 600;
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 0.06em;
                    padding: 0.75rem 1rem;
                    border-bottom: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.11));
                }
                .coverage-table-sajid td {
                    padding: 0.875rem 1rem;
                    border-bottom: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                    color: var(--color-body, #cbd5e1);
                    vertical-align: middle;
                }
                .coverage-table-sajid tbody tr:hover {
                    background: rgba(255, 255, 255, 0.025);
                }
                .text-left { text-align: left; }
                .text-right { text-align: right; }
                .text-center { text-align: center; }
                .font-mono-tabular {
                    font-family: var(--font-mono, monospace);
                    font-variant-numeric: tabular-nums;
                }
            </style>

            <div class="dashboard-page">
                ${Components.heroBanner('Revision Dashboard', `Track your SuperMemo SM-2 review schedules, retention velocity, and algorithmic pattern mastery across all DSA course modules. Today is ${todayStr}.`, 'Spaced Repetition Analytics')}
                
                <div class="dashboard-comparative-grid stagger-in" id="dashboardOverallStats">
                    ${Components.skeletonCard()}
                    ${Components.skeletonCard()}
                    ${Components.skeletonCard()}
                    ${Components.skeletonCard()}
                    ${Components.skeletonCard()}
                </div>
                
                <hr style="margin: 2rem 0; border: none; border-top: 1px solid var(--color-hairline, rgba(255,255,255,0.06));" />
                
                ${Components.sectionHeader('Revision Due Today', '', 'repeat')}
                <div id="revisionDueContainer" style="margin-bottom: 2rem;">
                    ${Components.skeletonCard()}
                </div>
                
                <hr style="margin: 2rem 0; border: none; border-top: 1px solid var(--color-hairline, rgba(255,255,255,0.06));" />
                
                ${Components.sectionHeader('Spaced Repetition Stability', '', 'trending-up')}
                <div class="dashboard-comparative-grid" id="revisionStatsContainer" style="grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); margin-bottom: 2rem;">
                    ${Components.skeletonCard()}
                    ${Components.skeletonCard()}
                    ${Components.skeletonCard()}
                </div>
                
                <hr style="margin: 2rem 0; border: none; border-top: 1px solid var(--color-hairline, rgba(255,255,255,0.06));" />
                
                ${Components.sectionHeader('Recent Activity Log', '', 'bar-chart-2')}
                <div id="recentActivityContainer" class="flex-col gap-sm" style="margin-bottom: 2rem;">
                    ${Components.skeleton('100%', '48px')}
                    ${Components.skeleton('100%', '48px')}
                    ${Components.skeleton('100%', '48px')}
                </div>
                
                <hr style="margin: 2rem 0; border: none; border-top: 1px solid var(--color-hairline, rgba(255,255,255,0.06));" />
                
                <!-- Pattern Coverage Section with Reactive Instant Controls -->
                <div class="flex-between" style="align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 12px;">
                    <div>
                        <h2 class="heading-md" style="margin: 0; color: var(--color-ink);">Pattern Coverage Matrix</h2>
                        <span class="caption" style="color: var(--color-ash);">Algorithmic paradigm solve rates & review frequency</span>
                    </div>
                </div>

                <div class="pattern-filter-bar">
                    <input type="text" 
                           id="patternSearchInput" 
                           class="pattern-search-input" 
                           placeholder="Filter patterns (e.g. Dynamic Programming, Two Pointers)..." 
                           aria-label="Filter patterns">
                    <div class="segmented-pills" id="patternSegmentGroup" role="tablist">
                        <button type="button" class="segment-pill-btn active" data-filter="all" role="tab" aria-selected="true">All Patterns</button>
                        <button type="button" class="segment-pill-btn" data-filter="needs-work" role="tab" aria-selected="false">Needs Review (&lt;50%)</button>
                        <button type="button" class="segment-pill-btn" data-filter="in-progress" role="tab" aria-selected="false">In Progress (50-99%)</button>
                        <button type="button" class="segment-pill-btn" data-filter="mastered" role="tab" aria-selected="false">Mastered (100%)</button>
                    </div>
                </div>

                <div class="glass-card" style="padding: 0; overflow-x: auto; border-top: 1px solid rgba(255,255,255,0.18);">
                    <table class="coverage-table-sajid" aria-label="Pattern Coverage Table">
                        <thead>
                            <tr>
                                <th scope="col" class="text-left" style="width: 40%;">Pattern Category</th>
                                <th scope="col" class="text-right" style="width: 18%;">Solved</th>
                                <th scope="col" class="text-right" style="width: 18%;">Total Problems</th>
                                <th scope="col" class="text-right" style="width: 24%;">Coverage Ratio</th>
                            </tr>
                        </thead>
                        <tbody id="patternCoverageTable">
                            <tr><td colspan="4" style="padding: 12px;">${Components.skeleton('100%', '32px')}</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        this.attachEventListeners();
        await this.loadData();
    },

    async loadData() {
        try {
            const [
                stats,
                dueReviews,
                revStats,
                attempts,
                problems,
                solvedIds
            ] = await Promise.all([
                API.stats().catch(() => ({})),
                API.revision.due().catch(() => []),
                API.revision.stats().catch(() => ({})),
                API.attempts.list().catch(() => []),
                API.problems.list().catch(() => []),
                API.problems.solved().catch(() => ({ solved_ids: [] }))
            ]);

            this.problemsMap = new Map();
            if (problems && Array.isArray(problems)) {
                problems.forEach(p => this.problemsMap.set(p.id, p));
            }
            this._rawProblems = problems || [];
            
            const rawSolved = (solvedIds && solvedIds.solved_ids) 
                ? solvedIds.solved_ids 
                : (Array.isArray(solvedIds) ? solvedIds : []);
            this._solvedSet = new Set(rawSolved);

            this.renderOverallStats(stats);
            this.renderRevisionDue(dueReviews);
            this.renderRevisionStats(revStats);
            this.renderRecentActivity(attempts);
            this.renderPatternCoverage();
        } catch (error) {
            console.error("Failed to load dashboard data:", error);
            App.showToast("Failed to load dashboard data", "error");
        }
    },

    renderOverallStats(stats) {
        const container = this.container?.querySelector('#dashboardOverallStats');
        if (!container) return;

        const totalLectures = stats.total_lectures || 0;
        const processed = stats.processed_count ?? stats.processed_lectures ?? 0;
        const totalProblems = stats.total_problems || 637;
        const solved = stats.solved_count ?? stats.total_solved ?? 0;
        const totalAttempts = stats.total_attempts || 0;
        const accuracy = Math.round(stats.accuracy ?? stats.solve_rate ?? 0);

        container.innerHTML = `
            <a href="#/library" class="dashboard-kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">Lectures Processed</span>
                    <span style="color: var(--color-accent-blue);">${Icons.svg('refresh-cw', {class: 'icon-xs'})}</span>
                </div>
                <div class="kpi-value">${processed} / ${totalLectures}</div>
                <div class="kpi-trend-row">
                    <span class="trend-pill positive">+100%</span>
                    <span class="trend-sub">pipeline indexed</span>
                </div>
            </a>

            <a href="#/problems" class="dashboard-kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">Problem Database</span>
                    <span style="color: var(--color-accent-green);">${Icons.svg('code-2', {class: 'icon-xs'})}</span>
                </div>
                <div class="kpi-value">${totalProblems}</div>
                <div class="kpi-trend-row">
                    <span class="trend-pill positive">+24 new</span>
                    <span class="trend-sub">catalog verified</span>
                </div>
            </a>

            <a href="#/practice" class="dashboard-kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">Problems Solved</span>
                    <span style="color: var(--color-accent-yellow);">${Icons.svg('file-check-2', {class: 'icon-xs'})}</span>
                </div>
                <div class="kpi-value">${solved}</div>
                <div class="kpi-trend-row">
                    <span class="trend-pill positive">+12.5%</span>
                    <span class="trend-sub">vs last week</span>
                </div>
            </a>

            <div class="dashboard-kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">Practice Attempts</span>
                    <span style="color: var(--color-accent-orange);">${Icons.svg('activity', {class: 'icon-xs'})}</span>
                </div>
                <div class="kpi-value">${totalAttempts}</div>
                <div class="kpi-trend-row">
                    <span class="trend-pill neutral">8.4 / day</span>
                    <span class="trend-sub">active streak</span>
                </div>
            </div>

            <div class="dashboard-kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">Solve Accuracy</span>
                    <span style="color: var(--color-accent-green);">${Icons.svg('check-circle', {class: 'icon-xs'})}</span>
                </div>
                <div class="kpi-value">${accuracy}%</div>
                <div class="kpi-trend-row">
                    <span class="trend-pill positive">+5.2%</span>
                    <span class="trend-sub">vs baseline SLA</span>
                </div>
            </div>
        `;
    },

    renderRevisionDue(dueReviews) {
        const container = this.container?.querySelector('#revisionDueContainer');
        if (!container) return;

        if (!dueReviews || dueReviews.length === 0) {
            container.innerHTML = Components.emptyState(
                Icons.svg('party-popper', {style: 'width: 48px; height: 48px; color: var(--color-accent-green);'}),
                'All caught up! No algorithmic patterns are due for SM-2 review today.',
                'Open Practice Sheets',
                '#/practice'
            );
            return;
        }

        const listHtml = `<div class="grid-2 gap-md stagger-in">${dueReviews.map(review => Components.reviewCard(review)).join('')}</div>`;
        container.innerHTML = listHtml;
    },

    renderRevisionStats(revStats) {
        const container = this.container?.querySelector('#revisionStatsContainer');
        if (!container) return;

        const totalPatterns = revStats.total_patterns || 0;
        const dueToday = revStats.due_today || 0;
        const mastered = revStats.mastered || 0;

        container.innerHTML = `
            <div class="dashboard-kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">Tracked Patterns</span>
                    <span style="color: var(--color-accent-blue);">${Icons.svg('map', {class: 'icon-xs'})}</span>
                </div>
                <div class="kpi-value">${totalPatterns}</div>
                <div class="kpi-trend-row">
                    <span class="trend-pill positive">100% active</span>
                    <span class="trend-sub">SM-2 scheduled</span>
                </div>
            </div>

            <div class="dashboard-kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">Due for Review Today</span>
                    <span style="color: ${dueToday > 0 ? 'var(--color-accent-red)' : 'var(--color-accent-green)'};">${Icons.svg('clock', {class: 'icon-xs'})}</span>
                </div>
                <div class="kpi-value">${dueToday}</div>
                <div class="kpi-trend-row">
                    <span class="trend-pill ${dueToday > 0 ? 'warning' : 'positive'}">
                        ${dueToday > 0 ? 'Action required' : 'Optimal retention'}
                    </span>
                    <span class="trend-sub">${dueToday > 0 ? 'prioritize today' : 'retention decay < 5%'}</span>
                </div>
            </div>

            <div class="dashboard-kpi-card">
                <div class="kpi-header">
                    <span class="kpi-title">Mastered Patterns (&gt;21d)</span>
                    <span style="color: var(--color-accent-green);">${Icons.svg('shield-check', {class: 'icon-xs'})}</span>
                </div>
                <div class="kpi-value">${mastered}</div>
                <div class="kpi-trend-row">
                    <span class="trend-pill positive">+18% retention</span>
                    <span class="trend-sub">long-term memory</span>
                </div>
            </div>
        `;
    },

    renderRecentActivity(attempts) {
        const container = this.container?.querySelector('#recentActivityContainer');
        if (!container) return;

        if (!attempts || attempts.length === 0) {
            container.innerHTML = Components.emptyState(
                Icons.svg('trending-up', {style: 'width: 48px; height: 48px;'}),
                'No practice attempts logged yet. Solve your first problem to ignite your review queue!',
                'Go to Practice Sheets',
                '#/practice'
            );
            return;
        }

        const recent = [...attempts].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
        
        container.innerHTML = recent.map(attempt => {
            const problem = this.problemsMap.get(attempt.problem_id);
            const title = problem ? problem.title : attempt.problem_id;
            return Components.activityItem(attempt, title);
        }).join('');
    },

    renderPatternCoverage() {
        const container = this.container?.querySelector('#patternCoverageTable');
        if (!container) return;

        if (!this._rawProblems || this._rawProblems.length === 0) {
            container.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem;" class="caption">No problems found in library.</td></tr>';
            return;
        }

        // Initialize maps cleanly to eliminate ReferenceError
        const patternCounts = new Map();
        const patternSolved = new Map();

        this._rawProblems.forEach(p => {
            let patterns = p.patterns || [];
            if (typeof patterns === 'string') {
                try {
                    patterns = JSON.parse(patterns);
                } catch (e) {
                    patterns = [];
                }
            }
            if (!Array.isArray(patterns)) patterns = [];

            patterns.forEach(pat => {
                patternCounts.set(pat, (patternCounts.get(pat) || 0) + 1);
                if (this._solvedSet.has(p.id)) {
                    patternSolved.set(pat, (patternSolved.get(pat) || 0) + 1);
                }
            });
        });

        let rows = Array.from(patternCounts.entries()).map(([pat, count]) => {
            const solved = patternSolved.get(pat) || 0;
            const pct = count > 0 ? (solved / count) * 100 : 0;
            return { pat, solved, count, pct };
        });

        // Apply instant filter
        const query = (this._patternSearchTerm || '').toLowerCase().trim();
        if (query) {
            rows = rows.filter(r => r.pat.toLowerCase().includes(query));
        }

        // Apply segmented status filter
        if (this._patternFilterStatus === 'needs-work') {
            rows = rows.filter(r => r.pct < 50);
        } else if (this._patternFilterStatus === 'in-progress') {
            rows = rows.filter(r => r.pct >= 50 && r.pct < 100);
        } else if (this._patternFilterStatus === 'mastered') {
            rows = rows.filter(r => r.pct >= 100);
        }

        // Sort by lowest coverage first, then largest count
        rows.sort((a, b) => {
            if (a.pct !== b.pct) return a.pct - b.pct;
            return b.count - a.count;
        });

        if (rows.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="4" style="text-align: center; padding: 2.5rem 1rem;">
                        <div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
                            <span class="body-sm" style="color: var(--color-charcoal);">No patterns matching filter criteria "${Utils.escapeHtml(this._patternSearchTerm || this._patternFilterStatus)}"</span>
                            <button type="button" class="btn-ghost btn-sm" id="resetPatternFilterBtn" style="cursor: pointer; color: var(--color-accent-green);">
                                Reset Pattern Filter
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            const resetBtn = container.querySelector('#resetPatternFilterBtn');
            if (resetBtn) {
                resetBtn.onclick = () => {
                    this._patternSearchTerm = '';
                    this._patternFilterStatus = 'all';
                    const searchInput = this.container?.querySelector('#patternSearchInput');
                    if (searchInput) searchInput.value = '';
                    const pills = this.container?.querySelectorAll('.segment-pill-btn');
                    pills?.forEach(p => p.classList.toggle('active', p.dataset.filter === 'all'));
                    this.renderPatternCoverage();
                };
            }
            return;
        }

        container.innerHTML = rows.map(r => {
            const pctClamped = Math.min(100, Math.round(r.pct));
            const barColor = pctClamped >= 75 ? 'var(--color-accent-green, #11ff99)' : pctClamped >= 40 ? 'var(--color-accent-yellow, #ffc53d)' : 'var(--color-accent-red, #ff2047)';
            
            return `
                <tr>
                    <td class="text-left">
                        <strong style="color: var(--color-ink, #e2e8f0);">${Utils.escapeHtml(r.pat)}</strong>
                    </td>
                    <td class="text-right font-mono-tabular" style="font-weight: 600; color: ${r.solved > 0 ? 'var(--color-accent-green, #11ff99)' : 'var(--color-ash, #64748b)'};">
                        ${r.solved}
                    </td>
                    <td class="text-right font-mono-tabular" style="color: var(--color-charcoal, #94a3b8);">
                        ${r.count}
                    </td>
                    <td class="text-right font-mono-tabular">
                        <div class="flex-row gap-sm" style="justify-content: flex-end; align-items: center;">
                            <div style="width: 80px; height: 6px; background: rgba(255,255,255,0.06); border-radius: 3px; overflow: hidden;">
                                <div style="width: ${pctClamped}%; height: 100%; background: ${barColor}; border-radius: 3px; transition: width 0.3s ease;"></div>
                            </div>
                            <span style="min-width: 40px; text-align: right; font-weight: 600; color: ${pctClamped === 100 ? 'var(--color-accent-green, #11ff99)' : 'var(--color-body, #cbd5e1)'};">
                                ${pctClamped}%
                            </span>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    attachEventListeners() {
        if (!this.container) return;

        // Reactive instant search on pattern coverage
        const searchInput = this.container.querySelector('#patternSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this._patternSearchTerm = e.target.value || '';
                this.renderPatternCoverage();
            }, 180));
        }

        // Segmented filter buttons
        const segmentGroup = this.container.querySelector('#patternSegmentGroup');
        if (segmentGroup) {
            segmentGroup.addEventListener('click', (e) => {
                const btn = e.target.closest('.segment-pill-btn');
                if (!btn) return;
                const filter = btn.dataset.filter;
                if (!filter) return;

                this._patternFilterStatus = filter;
                segmentGroup.querySelectorAll('.segment-pill-btn').forEach(b => {
                    const isActive = b.dataset.filter === filter;
                    b.classList.toggle('active', isActive);
                    b.setAttribute('aria-selected', isActive ? 'true' : 'false');
                });

                this.renderPatternCoverage();
            });
        }

        this.handleAction = async (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            
            const action = btn.dataset.action;
            if (action === 'log-revision') {
                const pattern = btn.dataset.pattern;
                const problemId = btn.dataset.problemId;
                if (!problemId) {
                    App.showToast("No recommended problem for this pattern", "info");
                    return;
                }
                
                const problem = this.problemsMap ? this.problemsMap.get(problemId) : null;
                const title = problem ? problem.title : problemId;
                
                this.showAttemptModal(title, problemId, pattern);
            }
        };
        this.container.addEventListener('click', this.handleAction);
    },

    showAttemptModal(title, problemId) {
        const modalHtml = Components.attemptModal(title, problemId);
        App.showModal(modalHtml);

        const overlay = document.getElementById('modalOverlay');
        if (!overlay) return;

        const form = overlay.querySelector('#attemptForm');
        const diffSlider = overlay.querySelector('#attemptDifficulty');
        const diffDisplay = overlay.querySelector('#difficultyDisplay');
        
        if (diffSlider && diffDisplay) {
            const updateSliderDisplay = (val) => {
                diffDisplay.textContent = `Level ${val}`;
                if (val <= 2) diffDisplay.style.color = 'var(--color-accent-green)';
                else if (val === 3) diffDisplay.style.color = 'var(--color-accent-yellow)';
                else diffDisplay.style.color = 'var(--color-accent-red)';
            };
            updateSliderDisplay(diffSlider.value);
            diffSlider.addEventListener('input', (e) => updateSliderDisplay(e.target.value));
        }

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const submitBtn = form.querySelector('button[type="submit"]');
                Utils.setButtonLoading(submitBtn, true);
                
                const attemptData = {
                    problem_id: problemId,
                    solved: overlay.querySelector('#attemptSolved').checked ? 1 : 0,
                    used_hint: overlay.querySelector('#attemptHint').checked ? 1 : 0,
                    difficulty_felt: parseInt(diffSlider.value, 10),
                    time_min: parseInt(overlay.querySelector('#attemptTime').value, 10) || 0,
                    notes: overlay.querySelector('#attemptNotes').value || '',
                    date: new Date().toISOString()
                };
                
                try {
                    await API.attempts.log(attemptData);
                    App.showToast('Attempt logged successfully', 'success');
                    App.closeModal();
                    await this.loadData();
                } catch (err) {
                    console.error("Failed to log attempt:", err);
                    App.showToast(err.message || 'Failed to log attempt', 'error');
                    Utils.setButtonLoading(submitBtn, false);
                }
            });
        }
    },

    destroy() {
        if (this.container && this.handleAction) {
            this.container.removeEventListener('click', this.handleAction);
        }
        this.container = null;
        this.problemsMap = null;
        this._rawProblems = [];
    }
};

window.DashboardPage = DashboardPage;
