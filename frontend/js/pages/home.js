window.HomePage = {
    async render(container) {
        this.container = container;
        const header = Components.pageHeader('GritX', 'Turn offline DSA lecture videos into indexed problem breakdowns, practice sheets, and SM-2 spaced repetition reviews.');

        container.innerHTML = `
            ${header}
            <div class="grid-4 gap-md stagger-in" style="margin: 1.5rem 0;">
                ${Components.skeletonCard()}
                ${Components.skeletonCard()}
                ${Components.skeletonCard()}
                ${Components.skeletonCard()}
            </div>
            ${Components.sectionHeader('Workflow Architecture', '', 'layers')}
            <div class="grid-4 gap-md stagger-in">
                ${Components.skeletonCard()}
                ${Components.skeletonCard()}
                ${Components.skeletonCard()}
                ${Components.skeletonCard()}
            </div>
        `;
        
        try {
            const stats = await API.stats();
            this.renderContent(stats || {});
        } catch (error) {
            console.error('Failed to load stats', error);
            this.renderContent({});
        }
    },

    renderContent(stats) {
        const totalLectures = stats.total_lectures || 0;
        const processed = stats.processed_count ?? stats.identified_lectures ?? 0;
        const totalProblems = stats.total_problems || 0;
        const solved = stats.solved_count ?? stats.solved_problems ?? 0;
        const solvedPct = totalProblems > 0 ? Math.round((solved / totalProblems) * 100) : 0;

        const html = `
            ${Components.pageHeader('GritX', 'Turn offline DSA lecture videos into indexed problem breakdowns, practice sheets, and SM-2 spaced repetition reviews.')}
            
            <div class="grid-4 gap-md stagger-in" style="margin: 1.5rem 0;">
                ${Components.statCard(totalLectures, 'Total Lectures', '#/library', `${processed} processed`)}
                ${Components.statCard(totalProblems, 'Problem Database', '#/problems', 'Indexed across patterns')}
                ${Components.statCard(solved, 'Problems Solved', '#/practice', `${solvedPct}% of database`)}
                ${Components.statCard(processed, 'Identified Lectures', '#/library', `${Math.max(0, totalLectures - processed)} pending`)}
            </div>

            ${Components.sectionHeader('Workflow Architecture', '', 'layers')}
            
            <div class="grid-4 gap-md stagger-in" style="margin-bottom: 2rem;">
                <a href="#/library" style="text-decoration: none; color: inherit; display: block;">
                    ${Components.glassCard(`
                        ${Icons.svg('refresh-cw', {class: 'icon-lg', style: 'margin-bottom: 12px; color: var(--text-muted);'})}
                        <h3 class="heading-sm" style="margin-bottom: 8px;">1. Scan & Process</h3>
                        <p class="body-sm">Index lecture folders, extract audio, and transcribe locally with Whisper</p>
                    `)}
                </a>
                <a href="#/problems" style="text-decoration: none; color: inherit; display: block;">
                    ${Components.glassCard(`
                        ${Icons.svg('code-2', {class: 'icon-lg', style: 'margin-bottom: 12px; color: var(--text-muted);'})}
                        <h3 class="heading-sm" style="margin-bottom: 8px;">2. Identified Code</h3>
                        <p class="body-sm">Extract coding problems, core insights, and solutions from transcripts</p>
                    `)}
                </a>
                <a href="#/practice" style="text-decoration: none; color: inherit; display: block;">
                    ${Components.glassCard(`
                        ${Icons.svg('file-check-2', {class: 'icon-lg', style: 'margin-bottom: 12px; color: var(--text-muted);'})}
                        <h3 class="heading-sm" style="margin-bottom: 8px;">3. Practice Sheets</h3>
                        <p class="body-sm">Review flashcards, multiple-choice quizzes, and concept ladders</p>
                    `)}
                </a>
                <a href="#/dashboard" style="text-decoration: none; color: inherit; display: block;">
                    ${Components.glassCard(`
                        ${Icons.svg('repeat', {class: 'icon-lg', style: 'margin-bottom: 12px; color: var(--text-muted);'})}
                        <h3 class="heading-sm" style="margin-bottom: 8px;">4. SM-2 Spaced Review</h3>
                        <p class="body-sm">Schedule pattern reviews on an interval curve for retention</p>
                    `)}
                </a>
            </div>
        `;
        
        this.container.innerHTML = html;
    },
    
    destroy() {
        this.container = null;
    }
};
