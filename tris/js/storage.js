// storage.js - High Score Storage

class Storage {
    constructor() {
        this.STORAGE_KEY = 'tris_highscores';
        this.OLD_STORAGE_KEY = 'retris_highscores';
        this.LAYOUT_KEY = 'tris_layout';
        this.migrateFromOldKey();
    }

    /**
     * Read the saved layout preference: 'classic' (the original iPhone-OS-2
     * side-rail everywhere, the default) or 'fill' (the full-screen reflow).
     */
    getLayout() {
        try {
            return localStorage.getItem(this.LAYOUT_KEY) === 'fill' ? 'fill' : 'classic';
        } catch (e) {
            return 'classic';
        }
    }

    /**
     * Persist the layout preference.
     */
    setLayout(mode) {
        const value = mode === 'classic' ? 'classic' : 'fill';
        try {
            localStorage.setItem(this.LAYOUT_KEY, value);
        } catch (e) {
            console.warn('Could not save layout preference:', e);
        }
        return value;
    }

    /**
     * Migrate scores from old 'retris_highscores' key to new 'tris_highscores' key
     */
    migrateFromOldKey() {
        try {
            const oldData = localStorage.getItem(this.OLD_STORAGE_KEY);
            if (oldData && !localStorage.getItem(this.STORAGE_KEY)) {
                localStorage.setItem(this.STORAGE_KEY, oldData);
                localStorage.removeItem(this.OLD_STORAGE_KEY);
            }
        } catch (e) {
            console.warn('Could not migrate old scores:', e);
        }
    }

    /**
     * Get all stored high scores
     */
    getScores() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.warn('Could not read from localStorage:', e);
            return [];
        }
    }

    /**
     * Save a new score
     */
    saveScore(name, score, level) {
        const scores = this.getScores();
        const newScore = {
            id: generateId(),
            // Store plain text and escape only when rendering. Pre-escaping
            // here would make names such as "A&B" display as "A&amp;B".
            name: name.slice(0, 20),
            score,
            level,
            date: new Date().toISOString()
        };

        scores.push(newScore);
        scores.sort((a, b) => b.score - a.score);

        // Keep top 10
        const topScores = scores.slice(0, 10);

        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(topScores));
        } catch (e) {
            console.warn('Could not save to localStorage:', e);
        }

        return topScores;
    }

    /**
     * Check if a score qualifies for the high score list
     */
    isHighScore(score) {
        const scores = this.getScores();
        if (scores.length < 10) return score > 0;
        return score > scores[scores.length - 1].score;
    }

    /**
     * Get the rank a score would have
     */
    getRank(score) {
        const scores = this.getScores();
        let rank = 1;
        for (const s of scores) {
            if (score > s.score) break;
            rank++;
        }
        return rank;
    }

    /**
     * Clear all scores
     */
    clearScores() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (e) {
            console.warn('Could not clear localStorage:', e);
        }
    }

    /**
     * Get the highest score
     */
    getHighestScore() {
        const scores = this.getScores();
        return scores.length > 0 ? scores[0].score : 0;
    }
}
