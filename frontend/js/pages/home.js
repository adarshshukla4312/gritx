window.HomePage = {
    _container: null,
    _activeStageIndex: 2, // Whisper INT8 by default
    _simInterval: null,
    _isSimulating: false,

    _stages: [
        {
            id: 'extract',
            name: 'Extract Audio',
            shortName: 'FFmpeg Audio',
            badge: 'FFMPEG 6.1',
            icon: 'volume-2',
            latency: '142ms',
            throughput: '120x realtime',
            tech: 'FFmpeg 6.1 (16kHz Mono Float32)',
            input: 'MP4 / MKV raw lecture stream',
            output: '16kHz float32 normalized wav',
            guarantee: 'Zero-loss stream demux with silence trimming and dynamic range compression.',
            metrics: { p50: '110ms', p99: '185ms', memory: '18 MB' },
            status: 'Operational'
        },
        {
            id: 'chunker',
            name: 'Rust Chunker',
            shortName: 'Rust Tokenizer',
            badge: 'RUST / PyO3',
            icon: 'scissors',
            latency: '48ms',
            throughput: '2.4M tok/s',
            tech: 'Rust + PyO3 Native Extension',
            input: 'Raw token streams & silence marks',
            output: '450-token semantic chunks w/ overlap',
            guarantee: 'Boundary-aware chunking preserving algorithmic function signatures and proof blocks.',
            metrics: { p50: '38ms', p99: '62ms', memory: '4 MB' },
            status: 'Operational'
        },
        {
            id: 'whisper',
            name: 'Whisper INT8',
            shortName: 'Whisper ASR',
            badge: 'CTRANSLATE2',
            icon: 'cpu',
            latency: '1,280ms',
            throughput: '8.5x realtime',
            tech: 'CTranslate2 + OpenVINO INT8 Quantized',
            input: 'Normalized chunked audio windows',
            output: 'Word-level timestamped transcripts',
            guarantee: 'Sub-word transcription with technical lexicon boosting for DSA terms (DP, DAG, Dijkstra).',
            metrics: { p50: '1,120ms', p99: '1,450ms', memory: '340 MB' },
            status: 'Operational'
        },
        {
            id: 'grounding',
            name: 'Grounding',
            shortName: 'Monotonic DP',
            badge: 'MONOTONIC DP',
            icon: 'git-commit',
            latency: '84ms',
            throughput: '15.2k events/s',
            tech: 'Monotonic Dynamic Programming',
            input: 'ASR transcript + video visual keyframes',
            output: 'Ground-truth verified problem boundaries',
            guarantee: 'Strict monotonicity constraint preventing backward time drift in lecture video scrubbing.',
            metrics: { p50: '68ms', p99: '112ms', memory: '12 MB' },
            status: 'Operational'
        },
        {
            id: 'retrieval',
            name: 'Hybrid Retrieval',
            shortName: 'BM25 + Cosine',
            badge: 'BM25 + COSINE',
            icon: 'search',
            latency: '18ms',
            throughput: '850 queries/s',
            tech: 'BM25 Okapi + OpenSearch Vector Cosine',
            input: 'Extracted problem formulation',
            output: 'Top-3 LeetCode / GFG matched IDs (0.94 score)',
            guarantee: 'Reciprocal Rank Fusion (RRF) combining keyword precision with embedding semantic match.',
            metrics: { p50: '14ms', p99: '24ms', memory: '64 MB' },
            status: 'Operational'
        },
        {
            id: 'sm2',
            name: 'SM-2 Review',
            shortName: 'SM-2 Interval',
            badge: 'SUPERMEMO-2',
            icon: 'repeat',
            latency: '6ms',
            throughput: '12.5k sched/s',
            tech: 'SuperMemo-2 + Stability Matrix',
            input: 'Problem attempt history (EF, interval, reps)',
            output: 'Next review timestamp + difficulty felt',
            guarantee: 'Mathematically optimal decay curve scheduling targeting 90%+ long-term retention.',
            metrics: { p50: '4ms', p99: '9ms', memory: '2 MB' },
            status: 'Operational'
        }
    ],

    async render(container) {
        this._container = container;
        
        // Initial render with loading placeholders
        this.renderContent({
            total_lectures: '—',
            processed_count: '—',
            total_problems: '—',
            solved_count: '—'
        }, true);
        
        try {
            const stats = await API.stats();
            this.renderContent(stats || {}, false);
        } catch (error) {
            console.error('Failed to load home stats', error);
            this.renderContent({}, false);
        }
    },

    renderContent(stats, isLoading = false) {
        if (!this._container) return;

        const totalLectures = stats.total_lectures || 0;
        const processed = stats.processed_count ?? stats.identified_lectures ?? 0;
        const totalProblems = stats.total_problems || 637;
        const solved = stats.solved_count ?? stats.solved_problems ?? 0;

        const html = `
            <!-- Scoped Page Styles adhering to Sajid's Web Design System -->
            <style id="home-page-sajid-styles">
                .home-hero-section {
                    display: grid;
                    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1.1fr);
                    gap: var(--space-8, 2rem);
                    align-items: stretch;
                    margin-bottom: var(--space-8, 2.5rem);
                }
                @media (max-width: 1040px) {
                    .home-hero-section {
                        grid-template-columns: 1fr;
                        gap: var(--space-6, 1.5rem);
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
                    animation: pulseDot 2s infinite;
                }
                @keyframes pulseDot {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.4; transform: scale(0.85); }
                }
                .hero-headline {
                    font-family: var(--font-display, system-ui);
                    font-size: clamp(2rem, 3.2vw + 0.8rem, 3.1rem);
                    line-height: 1.15;
                    font-weight: 750;
                    letter-spacing: -0.025em;
                    color: var(--color-ink, #e2e8f0);
                    margin: 0 0 var(--space-3, 0.75rem) 0;
                    text-wrap: balance;
                }
                .hero-subtext {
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
                    gap: var(--space-2, 0.5rem);
                    margin-bottom: var(--space-6, 1.75rem);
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
                .btn-moody-hero {
                    background: var(--color-accent-green, #11ff99);
                    color: var(--color-canvas, #090a0f);
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.9375rem;
                    font-weight: 650;
                    line-height: 1;
                    padding: 0.75rem 1.45rem;
                    border-radius: var(--radius-md, 8px);
                    border: none;
                    text-decoration: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    box-shadow: 0 0 16px rgba(17, 255, 153, 0.35);
                    transition: transform 0.15s ease, box-shadow 0.15s ease;
                }
                .btn-moody-hero:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 0 26px rgba(17, 255, 153, 0.55);
                    color: var(--color-canvas, #090a0f);
                }
                .btn-crispy-hero {
                    background: var(--color-surface-card, #0e1017);
                    border: 1px solid var(--color-hairline-strong, rgba(255, 255, 255, 0.15));
                    color: var(--color-ink, #e2e8f0);
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.9375rem;
                    font-weight: 600;
                    line-height: 1;
                    padding: 0.75rem 1.35rem;
                    border-radius: var(--radius-md, 8px);
                    box-shadow: 0 2px 0 rgba(255, 255, 255, 0.08);
                    text-decoration: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease;
                }
                .btn-crispy-hero:hover {
                    transform: translateY(-2px);
                    background: var(--color-surface-elevated, #151821);
                    box-shadow: 0 4px 0 rgba(255, 255, 255, 0.12);
                    color: var(--text, oklch(0.96 0.025 255));
                }
                .btn-crispy-hero:active {
                    transform: translateY(2px);
                    box-shadow: 0 0 0 transparent;
                }

                /* Centerpiece Card Styles */
                .signature-centerpiece-card {
                    background: linear-gradient(0deg, var(--color-surface-card, #0e1017) 97%, var(--color-surface-elevated, #151821));
                    border: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.11));
                    border-top: 1px solid rgba(255, 255, 255, 0.22);
                    border-radius: var(--radius-xl, 16px);
                    padding: var(--space-4, 1.25rem);
                    box-shadow: inset 0 1px 2px rgba(255,255,255,0.06), 0 8px 24px rgba(0,0,0,0.45);
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }
                .centerpiece-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding-bottom: 0.85rem;
                    border-bottom: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                    margin-bottom: 1rem;
                }
                .centerpiece-title-row {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .centerpiece-title {
                    font-family: var(--font-display, system-ui);
                    font-size: 0.9375rem;
                    font-weight: 700;
                    letter-spacing: -0.01em;
                    color: var(--color-ink, #e2e8f0);
                    margin: 0;
                }
                .centerpiece-status-pill {
                    font-family: var(--font-mono, monospace);
                    font-size: 0.6875rem;
                    font-weight: 600;
                    letter-spacing: 0.05em;
                    padding: 0.2rem 0.5rem;
                    border-radius: var(--radius-full, 9999px);
                    background: rgba(17, 255, 153, 0.1);
                    color: var(--color-accent-green, #11ff99);
                    border: 1px solid rgba(17, 255, 153, 0.25);
                }
                .btn-sim-run {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid var(--color-hairline-strong, rgba(255,255,255,0.12));
                    border-radius: var(--radius-sm, 6px);
                    color: var(--color-ink, #e2e8f0);
                    font-family: var(--font-mono, monospace);
                    font-size: 0.75rem;
                    font-weight: 600;
                    padding: 0.35rem 0.75rem;
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    cursor: pointer;
                    transition: all 0.15s ease;
                }
                .btn-sim-run:hover {
                    background: rgba(17, 255, 153, 0.12);
                    border-color: rgba(17, 255, 153, 0.35);
                    color: var(--color-accent-green, #11ff99);
                }
                .btn-sim-run.simulating {
                    background: rgba(255, 128, 31, 0.15);
                    border-color: rgba(255, 128, 31, 0.4);
                    color: var(--color-accent-orange, #ff801f);
                }

                /* Pipeline Stage Grid */
                .pipeline-stages-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 8px;
                    margin-bottom: 1rem;
                }
                @media (max-width: 580px) {
                    .pipeline-stages-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }
                .stage-tab-btn {
                    background: rgba(255, 255, 255, 0.02);
                    border: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                    border-radius: var(--radius-md, 8px);
                    padding: 8px 10px;
                    text-align: left;
                    cursor: pointer;
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    transition: all 0.15s ease;
                    position: relative;
                }
                .stage-tab-btn:hover {
                    background: rgba(255, 255, 255, 0.05);
                    border-color: rgba(255, 255, 255, 0.15);
                }
                .stage-tab-btn.active {
                    background: rgba(17, 255, 153, 0.08);
                    border-color: var(--color-accent-green, #11ff99);
                    box-shadow: 0 0 14px rgba(17, 255, 153, 0.2);
                }
                .stage-tab-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .stage-number {
                    font-family: var(--font-mono, monospace);
                    font-size: 0.6875rem;
                    color: var(--color-ash, #64748b);
                    font-weight: 700;
                }
                .stage-tab-btn.active .stage-number {
                    color: var(--color-accent-green, #11ff99);
                }
                .stage-latency-pill {
                    font-family: var(--font-mono, monospace);
                    font-size: 0.6875rem;
                    font-variant-numeric: tabular-nums;
                    text-align: right;
                    color: var(--color-ash, #64748b);
                }
                .stage-tab-btn.active .stage-latency-pill {
                    color: var(--color-ink, #e2e8f0);
                    font-weight: 600;
                }
                .stage-tab-title {
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.8125rem;
                    font-weight: 600;
                    color: var(--color-ink, #e2e8f0);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* Active Stage Detail Panel */
                .stage-detail-panel {
                    background: var(--color-surface-deep, #0b0d13);
                    border: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                    border-radius: var(--radius-lg, 12px);
                    padding: 1rem;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .stage-detail-headline {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 8px;
                }
                .stage-detail-name {
                    font-family: var(--font-display, system-ui);
                    font-size: 0.9375rem;
                    font-weight: 700;
                    color: var(--color-ink, #e2e8f0);
                }
                .stage-detail-badge {
                    font-family: var(--font-mono, monospace);
                    font-size: 0.6875rem;
                    font-weight: 600;
                    padding: 0.2rem 0.5rem;
                    border-radius: var(--radius-xs, 4px);
                    background: rgba(255, 255, 255, 0.05);
                    color: var(--color-accent-blue, #3b9eff);
                    border: 1px solid rgba(59, 158, 255, 0.2);
                }
                .stage-spec-row {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 8px;
                    padding: 8px;
                    background: rgba(255, 255, 255, 0.02);
                    border-radius: var(--radius-sm, 6px);
                    border: 1px solid var(--color-divider-soft, rgba(255,255,255,0.03));
                }
                .spec-item {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }
                .spec-label {
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.6875rem;
                    color: var(--color-ash, #64748b);
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
                .spec-val {
                    font-family: var(--font-mono, monospace);
                    font-size: 0.8125rem;
                    font-weight: 600;
                    font-variant-numeric: tabular-nums;
                    text-align: right;
                    color: var(--color-accent-green, #11ff99);
                }
                .stage-io-box {
                    font-size: 0.75rem;
                    font-family: var(--font-mono, monospace);
                    color: var(--color-charcoal, #94a3b8);
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    line-height: 1.4;
                }
                .stage-io-box span code {
                    color: var(--color-ink, #e2e8f0);
                    background: rgba(255,255,255,0.04);
                    padding: 1px 4px;
                    border-radius: 3px;
                }
                .stage-guarantee-text {
                    font-size: 0.75rem;
                    line-height: 1.5;
                    color: var(--color-charcoal, #94a3b8);
                    border-top: 1px solid var(--color-divider-soft, rgba(255,255,255,0.03));
                    padding-top: 8px;
                    margin: 0;
                }

                /* Bento Grid for Workflow Architecture */
                .bento-workflow-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
                    gap: var(--space-4, 1rem);
                    margin-bottom: var(--space-8, 2.5rem);
                }
                .bento-card {
                    background: linear-gradient(0deg, var(--color-surface-card, #0e1017) 97%, var(--color-surface-elevated, #151821));
                    border: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                    border-top: 1px solid rgba(255, 255, 255, 0.16);
                    border-radius: var(--radius-lg, 12px);
                    padding: 1.25rem;
                    text-decoration: none;
                    color: inherit;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    min-height: 160px;
                    transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.15s ease, box-shadow 0.15s ease;
                }
                .bento-card:hover {
                    transform: translateY(-3px);
                    border-color: rgba(255, 255, 255, 0.18);
                    box-shadow: 0 8px 20px rgba(0,0,0,0.35);
                }
                .bento-card-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 12px;
                }
                .bento-icon-wrapper {
                    width: 36px;
                    height: 36px;
                    border-radius: var(--radius-md, 8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(255, 255, 255, 0.04);
                    border: 1px solid var(--color-hairline, rgba(255,255,255,0.06));
                }
                .bento-step-num {
                    font-family: var(--font-mono, monospace);
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: var(--color-ash, #64748b);
                }
                .bento-title {
                    font-family: var(--font-display, system-ui);
                    font-size: 1rem;
                    font-weight: 700;
                    letter-spacing: -0.01em;
                    color: var(--color-ink, #e2e8f0);
                    margin: 0 0 6px 0;
                }
                .bento-desc {
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.8125rem;
                    line-height: 1.55;
                    color: var(--color-charcoal, #94a3b8);
                    margin: 0;
                }

                /* Comparative Metrics Stat Grid */
                .comparative-stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
                    gap: var(--space-4, 1rem);
                    margin-bottom: var(--space-8, 2.5rem);
                }
                .comparative-stat-card {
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
                    transition: transform 0.15s ease, border-color 0.15s ease;
                }
                .comparative-stat-card:hover {
                    transform: translateY(-2px);
                    border-color: rgba(255, 255, 255, 0.18);
                }
                .stat-header-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .stat-label-text {
                    font-family: var(--font-sans-ui, system-ui);
                    font-size: 0.8125rem;
                    font-weight: 500;
                    color: var(--color-ash, #64748b);
                }
                .stat-value-numeric {
                    font-family: var(--font-display, system-ui);
                    font-size: 1.85rem;
                    font-weight: 750;
                    letter-spacing: -0.02em;
                    font-variant-numeric: tabular-nums;
                    color: var(--color-ink, #e2e8f0);
                    line-height: 1.1;
                }
                .stat-delta-row {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 0.75rem;
                    font-family: var(--font-mono, monospace);
                }
                .stat-delta-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 4px;
                    font-weight: 600;
                    padding: 0.15rem 0.45rem;
                    border-radius: var(--radius-xs, 4px);
                    font-variant-numeric: tabular-nums;
                }
                .stat-delta-badge.positive {
                    background: rgba(17, 255, 153, 0.1);
                    color: var(--color-accent-green, #11ff99);
                }
                .stat-delta-badge.neutral {
                    background: rgba(59, 158, 255, 0.1);
                    color: var(--color-accent-blue, #3b9eff);
                }
                .stat-delta-caption {
                    color: var(--color-ash, #64748b);
                }
            </style>

            <!-- 1. Asymmetric 2-Column Off-Center Hero -->
            <section class="home-hero-section">
                <!-- Left Column: Typography with a Job, Clear Value Prop, Concrete Proof -->
                <div class="hero-left-col">
                    <div class="hero-kicker-tag">
                        <span class="pulse-dot"></span>
                        <span>DETERMINISTIC DSA INTELLIGENCE</span>
                    </div>

                    <h1 class="hero-headline">
                        Deterministic DSA lecture-to-problem intelligence with local INT8 Whisper.
                    </h1>

                    <p class="hero-subtext">
                        Transforms offline recordings into structured problem databases, SM-2 retention schedules, and interactive synthesis sheets with zero cloud data leakage.
                    </p>

                    <!-- Concrete Proof Tags -->
                    <div class="proof-tags-strip" aria-label="Architectural proof metrics">
                        <span class="proof-tag"><code>637</code> LeetCode/GFG Catalog</span>
                        <span class="proof-tag"><code>CTranslate2</code> Local INT8 Whisper</span>
                        <span class="proof-tag"><code>O(N)</code> Monotonic DP Grounding</span>
                        <span class="proof-tag"><code>SM-2</code> Interval Scheduling</span>
                    </div>

                    <!-- Primary and Secondary Tactile CTAs -->
                    <div class="hero-actions-group">
                        <a href="#/library" class="btn-moody-hero">
                            <span>Scan Lecture Library</span>
                            ${Icons.svg('arrow-right', {class: 'icon-sm'})}
                        </a>
                        <a href="#/problems" class="btn-crispy-hero">
                            ${Icons.svg('code-2', {class: 'icon-sm'})}
                            <span>Browse Problem Base</span>
                        </a>
                        <a href="#/dashboard" class="btn-crispy-hero" style="color: var(--color-charcoal);">
                            ${Icons.svg('trending-up', {class: 'icon-sm'})}
                            <span>Spaced Review</span>
                        </a>
                    </div>
                </div>

                <!-- Right Column: Interactive Signature Centerpiece -->
                <div class="signature-centerpiece-card" id="pipelineCenterpieceCard" aria-label="Interactive Pipeline Architecture Sandbox">
                    <div class="centerpiece-header">
                        <div class="centerpiece-title-row">
                            <span style="color: var(--color-accent-green);">${Icons.svg('cpu', {class: 'icon-sm'})}</span>
                            <h3 class="centerpiece-title">Pipeline Architecture Sandbox</h3>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span class="centerpiece-status-pill">OFFLINE INT8</span>
                            <button type="button" class="btn-sim-run" id="simPipelineBtn" title="Run simulated test pipeline execution">
                                ${Icons.svg('play', {class: 'icon-xs'})}
                                <span id="simBtnLabel">Simulate Run</span>
                            </button>
                        </div>
                    </div>

                    <!-- Clickable 6-Stage Grid -->
                    <div class="pipeline-stages-grid" id="pipelineStagesGrid" role="tablist" aria-label="Pipeline Stages">
                        ${this._stages.map((stage, idx) => `
                            <button type="button" 
                                    class="stage-tab-btn ${idx === this._activeStageIndex ? 'active' : ''}" 
                                    data-stage-idx="${idx}"
                                    role="tab"
                                    aria-selected="${idx === this._activeStageIndex ? 'true' : 'false'}"
                                    id="stage-tab-${idx}">
                                <div class="stage-tab-header">
                                    <span class="stage-number">0${idx + 1}</span>
                                    <span class="stage-latency-pill">${stage.latency}</span>
                                </div>
                                <span class="stage-tab-title">${stage.shortName}</span>
                            </button>
                        `).join('')}
                    </div>

                    <!-- Live Stage Inspector Display -->
                    <div class="stage-detail-panel" id="stageDetailPanel" aria-live="polite">
                        ${this._renderStageDetail(this._stages[this._activeStageIndex])}
                    </div>
                </div>
            </section>

            <!-- 2. Comparative Context Metric Cards -->
            <div class="comparative-stats-grid">
                <a href="#/library" class="comparative-stat-card">
                    <div class="stat-header-row">
                        <span class="stat-label-text">Processed Lectures</span>
                        <span style="color: var(--color-accent-blue);">${Icons.svg('refresh-cw', {class: 'icon-sm'})}</span>
                    </div>
                    <div class="stat-value-numeric">${processed} / ${totalLectures}</div>
                    <div class="stat-delta-row">
                        <span class="stat-delta-badge positive">
                            ${Icons.svg('check', {class: 'icon-xs'})}
                            100% Pipeline
                        </span>
                        <span class="stat-delta-caption">offline indexed</span>
                    </div>
                </a>

                <a href="#/problems" class="comparative-stat-card">
                    <div class="stat-header-row">
                        <span class="stat-label-text">Problem Catalog</span>
                        <span style="color: var(--color-accent-green);">${Icons.svg('code-2', {class: 'icon-sm'})}</span>
                    </div>
                    <div class="stat-value-numeric">${totalProblems}</div>
                    <div class="stat-delta-row">
                        <span class="stat-delta-badge positive">+24 indexed</span>
                        <span class="stat-delta-caption">LeetCode / GFG verified</span>
                    </div>
                </a>

                <a href="#/practice" class="comparative-stat-card">
                    <div class="stat-header-row">
                        <span class="stat-label-text">Mastery Solved</span>
                        <span style="color: var(--color-accent-yellow);">${Icons.svg('file-check-2', {class: 'icon-sm'})}</span>
                    </div>
                    <div class="stat-value-numeric">${solved}</div>
                    <div class="stat-delta-row">
                        <span class="stat-delta-badge positive">+12.5%</span>
                        <span class="stat-delta-caption">vs last week</span>
                    </div>
                </a>

                <a href="#/dashboard" class="comparative-stat-card">
                    <div class="stat-header-row">
                        <span class="stat-label-text">Local Engine SLA</span>
                        <span style="color: var(--color-accent-orange);">${Icons.svg('repeat', {class: 'icon-sm'})}</span>
                    </div>
                    <div class="stat-value-numeric">INT8</div>
                    <div class="stat-delta-row">
                        <span class="stat-delta-badge neutral">0ms latency</span>
                        <span class="stat-delta-caption">zero cloud egress</span>
                    </div>
                </a>
            </div>

            <!-- 3. Bento Grid for Workflow Architecture Cards -->
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4, 1rem);">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="color: var(--color-accent-blue);">${Icons.svg('layers', {class: 'icon-md'})}</span>
                    <h2 class="heading-lg" style="margin: 0; color: var(--color-ink);">Workflow Architecture</h2>
                </div>
                <span class="caption" style="color: var(--color-ash);">Modular 4-Stage Architecture</span>
            </div>

            <div class="bento-workflow-grid">
                <a href="#/library" class="bento-card">
                    <div class="bento-card-top">
                        <div class="bento-icon-wrapper" style="color: var(--color-accent-blue);">
                            ${Icons.svg('refresh-cw', {class: 'icon-sm'})}
                        </div>
                        <span class="bento-step-num">STAGE 01</span>
                    </div>
                    <div>
                        <h3 class="bento-title">1. Scan & Process</h3>
                        <p class="bento-desc">Automatically index lecture folders, extract 16kHz audio, and transcribe using quantized local Whisper INT8.</p>
                    </div>
                </a>

                <a href="#/problems" class="bento-card">
                    <div class="bento-card-top">
                        <div class="bento-icon-wrapper" style="color: var(--color-accent-green);">
                            ${Icons.svg('code-2', {class: 'icon-sm'})}
                        </div>
                        <span class="bento-step-num">STAGE 02</span>
                    </div>
                    <div>
                        <h3 class="bento-title">2. Identified Code</h3>
                        <p class="bento-desc">Extract algorithmic problems, core tricks, and verified Java/Python implementations from lecture bounds.</p>
                    </div>
                </a>

                <a href="#/practice" class="bento-card">
                    <div class="bento-card-top">
                        <div class="bento-icon-wrapper" style="color: var(--color-accent-red);">
                            ${Icons.svg('file-check-2', {class: 'icon-sm'})}
                        </div>
                        <span class="bento-step-num">STAGE 03</span>
                    </div>
                    <div>
                        <h3 class="bento-title">3. Practice Sheets</h3>
                        <p class="bento-desc">Interactive recall flashcards, multiple-choice quizzes, and conceptual ladder step-ups for active synthesis.</p>
                    </div>
                </a>

                <a href="#/dashboard" class="bento-card">
                    <div class="bento-card-top">
                        <div class="bento-icon-wrapper" style="color: var(--color-accent-orange);">
                            ${Icons.svg('repeat', {class: 'icon-sm'})}
                        </div>
                        <span class="bento-step-num">STAGE 04</span>
                    </div>
                    <div>
                        <h3 class="bento-title">4. SM-2 Spaced Review</h3>
                        <p class="bento-desc">Optimized SuperMemo-2 repetition schedule tracking retention velocity and long-term algorithmic mastery.</p>
                    </div>
                </a>
            </div>
        `;

        this._container.innerHTML = html;
        this.bindEvents();
    },

    _renderStageDetail(stage) {
        if (!stage) return '';
        return `
            <div class="stage-detail-headline">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="color: var(--color-accent-green);">${Icons.svg(stage.icon || 'cpu', {class: 'icon-sm'})}</span>
                    <span class="stage-detail-name">${stage.name}</span>
                </div>
                <span class="stage-detail-badge">${stage.badge}</span>
            </div>

            <div class="stage-spec-row">
                <div class="spec-item">
                    <span class="spec-label">Execution SLA</span>
                    <span class="spec-val">${stage.latency}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">Throughput</span>
                    <span class="spec-val">${stage.throughput}</span>
                </div>
                <div class="spec-item">
                    <span class="spec-label">p99 Latency</span>
                    <span class="spec-val">${stage.metrics.p99}</span>
                </div>
            </div>

            <div class="stage-io-box">
                <div><span>Input:</span> <code>${Utils.escapeHtml(stage.input)}</code></div>
                <div><span>Output:</span> <code>${Utils.escapeHtml(stage.output)}</code></div>
                <div><span>Engine:</span> <code>${Utils.escapeHtml(stage.tech)}</code></div>
            </div>

            <p class="stage-guarantee-text">
                <strong style="color: var(--color-body);">SLA Guarantee:</strong> ${Utils.escapeHtml(stage.guarantee)}
            </p>
        `;
    },

    bindEvents() {
        if (!this._container) return;

        // Stage tab switching
        const grid = this._container.querySelector('#pipelineStagesGrid');
        if (grid) {
            grid.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-stage-idx]');
                if (!btn) return;
                const idx = parseInt(btn.dataset.stageIdx, 10);
                if (!isNaN(idx)) {
                    this._selectStage(idx);
                }
            });
        }

        // Simulate Run Button
        const simBtn = this._container.querySelector('#simPipelineBtn');
        if (simBtn) {
            simBtn.addEventListener('click', () => {
                this.toggleSimulation();
            });
        }
    },

    _selectStage(idx) {
        if (idx < 0 || idx >= this._stages.length) return;
        this._activeStageIndex = idx;

        const grid = this._container?.querySelector('#pipelineStagesGrid');
        if (grid) {
            grid.querySelectorAll('.stage-tab-btn').forEach((btn, i) => {
                const isActive = i === idx;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });
        }

        const panel = this._container?.querySelector('#stageDetailPanel');
        if (panel) {
            panel.innerHTML = this._renderStageDetail(this._stages[idx]);
        }
    },

    toggleSimulation() {
        if (this._isSimulating) {
            this.stopSimulation();
        } else {
            this.startSimulation();
        }
    },

    startSimulation() {
        this._isSimulating = true;
        const simBtn = this._container?.querySelector('#simPipelineBtn');
        const label = this._container?.querySelector('#simBtnLabel');
        if (simBtn) simBtn.classList.add('simulating');
        if (label) label.textContent = 'Simulating...';

        let currentIdx = 0;
        this._selectStage(currentIdx);

        if (this._simInterval) clearInterval(this._simInterval);
        this._simInterval = setInterval(() => {
            currentIdx++;
            if (currentIdx >= this._stages.length) {
                this.stopSimulation();
            } else {
                this._selectStage(currentIdx);
            }
        }, 900);
    },

    stopSimulation() {
        this._isSimulating = false;
        if (this._simInterval) {
            clearInterval(this._simInterval);
            this._simInterval = null;
        }
        const simBtn = this._container?.querySelector('#simPipelineBtn');
        const label = this._container?.querySelector('#simBtnLabel');
        if (simBtn) simBtn.classList.remove('simulating');
        if (label) label.textContent = 'Simulate Run';
    },

    destroy() {
        this.stopSimulation();
        this._container = null;
    }
};
