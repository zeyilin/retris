// main.js - App Initialization and State Management

class App {
    constructor() {
        this.game = new Game();
        this.storage = new Storage();
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.gameOverTimer = null;
        this.lastRenderedRevision = -1;

        // DOM elements cache
        this.elements = {};

        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.cacheElements();
        this.syncInterfaceScale();
        this.setupRenderer();
        this.setupControls();
        this.setupGameCallbacks();
        this.setupMenuListeners();
        this.setupLayoutToggle();
        this.setupResponsive();

        // Show menu
        this.showScreen('menu');
    }

    /**
     * Cache DOM elements for performance
     */
    cacheElements() {
        this.elements = {
            // Canvases
            gameCanvas: document.getElementById('game-canvas'),
            nextCanvas: document.getElementById('next-canvas'),

            // Displays
            levelDisplay: document.getElementById('level-display'),
            scoreDisplay: document.getElementById('score-display'),
            finalScoreDisplay: document.getElementById('final-score'),

            // Screens
            screens: {
                menu: document.getElementById('screen-menu'),
                game: document.getElementById('screen-game'),
                gameover: document.getElementById('screen-gameover'),
                highscores: document.getElementById('screen-highscores'),
                about: document.getElementById('screen-about')
            },

            // Overlays
            pauseOverlay: document.getElementById('pause-overlay'),

            // Forms
            scoreForm: document.getElementById('score-form'),
            playerNameInput: document.getElementById('player-name'),

            // Containers
            gameContainer: document.querySelector('.game-container'),
            scoresList: document.getElementById('scores-list'),

            // Buttons
            menuBtn: document.getElementById('menu-btn'),
            resumeButton: document.querySelector('[data-action="resume"]'),
            layoutButtons: Array.from(document.querySelectorAll('.seg-btn[data-layout]'))
        };
    }

    /** Keep rem-based interface measurements tied to 1% of the composition. */
    syncInterfaceScale() {
        const supportsContainerUnits = window.CSS?.supports?.('width', '1cqw') === true;
        if (!supportsContainerUnits) {
            const app = document.getElementById('app');
            const styles = getComputedStyle(app);
            const availableWidth = app.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
            const availableHeight = app.clientHeight - parseFloat(styles.paddingTop) - parseFloat(styles.paddingBottom);
            const height = Math.min(availableHeight, availableWidth * 460 / 320);
            this.elements.gameContainer.style.width = `${height * 320 / 460}px`;
            this.elements.gameContainer.style.height = `${height}px`;
        }

        const height = this.elements.gameContainer?.getBoundingClientRect().height;
        if (height) document.documentElement.style.fontSize = `${height / 100}px`;
    }

    /**
     * Setup the renderer
     */
    setupRenderer() {
        this.renderer = new Renderer(
            this.elements.gameCanvas,
            this.elements.nextCanvas
        );
    }

    /**
     * Setup controls
     */
    setupControls() {
        this.controls = new Controls(this.game);
    }

    /**
     * Setup game event callbacks
     */
    setupGameCallbacks() {
        this.game.onScoreUpdate = (score) => {
            this.updateDisplay();
        };

        this.game.onLevelUp = (level) => {
            this.updateDisplay();
            // Add pulse animation to level display
            if (this.elements.levelDisplay) {
                this.elements.levelDisplay.classList.add('level-up');
                setTimeout(() => {
                    this.elements.levelDisplay.classList.remove('level-up');
                }, 600);
            }
        };

        this.game.onLineClear = (lines, points) => {
            this.elements.gameCanvas.classList.remove('line-clear-flash');
            void this.elements.gameCanvas.offsetWidth;
            this.elements.gameCanvas.classList.add('line-clear-flash');
            if (navigator.vibrate) navigator.vibrate(lines === 4 ? [20, 25, 35] : 18);
        };

        this.game.onPiecePlace = () => {
            if (navigator.vibrate) navigator.vibrate(6);
        };

        this.game.onGameOver = (score, level, lines) => {
            this.handleGameOver(score, level, lines);
        };
    }

    /**
     * Setup menu and UI event listeners
     */
    setupMenuListeners() {
        // Action buttons (data-action attribute)
        document.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.handleAction(btn.dataset.action);
            });
        });

        // Menu buttons
        if (this.elements.menuBtn) {
            this.elements.menuBtn.addEventListener('click', () => {
                this.handleMenuPress();
            });
        }

        // Score form submission
        if (this.elements.scoreForm) {
            this.elements.scoreForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleScoreSubmit();
            });
        }

        // Tab switching
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.renderHighScores(tab.dataset.tab);
            });
        });
    }

    /**
     * Handle menu button press
     */
    handleMenuPress() {
        this.clearGameOverTimer();
        if (this.game.state === 'playing') {
            this.game.pause();
            this.updatePauseOverlay();
        }
        this.stopGameLoop();
        this.showScreen('menu');
    }

    /**
     * Handle action button clicks
     */
    handleAction(action) {
        switch (action) {
            case 'resume':
                if (this.game.state === 'paused') {
                    this.game.pause();
                    this.showScreen('game');
                    this.updatePauseOverlay();
                    this.gameLoop();
                }
                break;
            case 'new-game':
                this.startGame();
                break;
            case 'high-scores':
                this.showScreen('highscores');
                this.renderHighScores('local');
                break;
            case 'about':
                this.showScreen('about');
                break;
            case 'play-again':
                this.startGame();
                break;
            case 'main-menu':
                this.showScreen('menu');
                break;
        }
    }

    /**
     * Start a new game
     */
    startGame() {
        this.clearGameOverTimer();
        this.stopGameLoop();
        this.game.start();
        this.lastRenderedRevision = -1;
        this.showScreen('game');
        this.updateDisplay();
        this.updatePauseOverlay();
        this.gameLoop();
    }

    /**
     * Main game loop
     */
    gameLoop() {
        if (this.game.state === 'gameover') {
            return;
        }

        if (this.lastRenderedRevision !== this.game.revision) {
            this.renderer.render(this.game);
            this.lastRenderedRevision = this.game.revision;
        }

        // Update pause overlay if needed
        this.updatePauseOverlay();

        // Continue loop
        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * Stop the game loop
     */
    stopGameLoop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    clearGameOverTimer() {
        if (this.gameOverTimer) {
            clearTimeout(this.gameOverTimer);
            this.gameOverTimer = null;
        }
    }

    /**
     * Handle game over
     */
    handleGameOver(score, level, lines) {
        this.stopGameLoop();

        // Final render
        this.renderer.render(this.game);

        // Update final score display
        if (this.elements.finalScoreDisplay) {
            this.elements.finalScoreDisplay.textContent = formatNumber(score);
        }

        // Clear the name input
        if (this.elements.playerNameInput) {
            this.elements.playerNameInput.value = '';
        }

        // Show game over screen
        this.clearGameOverTimer();
        this.gameOverTimer = setTimeout(() => {
            this.gameOverTimer = null;
            if (this.game.state !== 'gameover') return;
            this.showScreen('gameover');
            if (this.elements.levelDisplay) this.elements.levelDisplay.textContent = '';
            if (this.elements.scoreDisplay) this.elements.scoreDisplay.textContent = '';
            this.renderer.clearNextPiece();
            this.elements.playerNameInput?.focus({ preventScroll: true });
        }, 500);
    }

    /**
     * Handle score form submission
     */
    handleScoreSubmit() {
        const name = this.elements.playerNameInput.value.trim();
        if (name) {
            this.storage.saveScore(name, this.game.score, this.game.level);
            this.showScreen('highscores');
            this.renderHighScores('local');
        }
    }

    /**
     * Update score and level displays
     */
    updateDisplay() {
        const score = formatNumber(this.game.score);
        const level = this.game.level;

        // Desktop displays
        if (this.elements.levelDisplay) {
            this.elements.levelDisplay.textContent = level;
        }
        if (this.elements.scoreDisplay) {
            this.elements.scoreDisplay.textContent = score;
        }

    }

    /**
     * Update pause overlay visibility
     */
    updatePauseOverlay() {
        if (this.elements.pauseOverlay) {
            this.elements.pauseOverlay.classList.toggle('hidden', this.game.state !== 'paused');
        }
    }

    /**
     * Show a specific screen
     */
    showScreen(screenId) {
        Object.values(this.elements.screens).forEach(screen => {
            if (screen) screen.classList.remove('active');
        });

        const targetScreen = this.elements.screens[screenId];
        if (targetScreen) {
            targetScreen.classList.add('active');
        }

        if (this.elements.resumeButton) {
            const canResume = screenId === 'menu' && this.game.state === 'paused' && this.game.currentPiece;
            this.elements.resumeButton.classList.toggle('hidden', !canResume);
        }

        // Handle game loop based on screen
        if (screenId !== 'game' && this.game.state === 'playing') {
            // Keep game running in background when showing menu
        }
    }

    /**
     * Render high scores list
     */
    renderHighScores(type = 'local') {
        const container = this.elements.scoresList;
        if (!container) return;

        const scores = type === 'local' ? this.storage.getScores() : [];

        if (scores.length === 0) {
            container.innerHTML = '<p class="no-scores">No scores yet. Play to set a record!</p>';
            return;
        }

        container.innerHTML = scores.map((score, index) => `
            <div class="score-row">
                <span class="score-rank-name">${index + 1}. ${sanitize(score.name)}</span>
                <span class="score-value">${formatNumber(score.score)}</span>
            </div>
        `).join('');
    }

    /**
     * Recompute the interface scale and canvas geometry, then repaint. Used on
     * viewport resize and whenever the layout preference changes (both alter the
     * game-container size the renderer measures from).
     */
    refreshViewport() {
        this.syncInterfaceScale();
        this.renderer.updateCanvasSize();
        this.controls.updateCellSize();
        this.lastRenderedRevision = -1;
        if (this.game.state === 'playing' || this.game.state === 'paused') {
            this.renderer.render(this.game);
        } else if (this.game.state === 'gameover') {
            this.renderer.clearNextPiece();
        }
    }

    /**
     * Wire the classic ⇆ full-screen layout toggle on the About screen and
     * apply the stored preference.
     */
    setupLayoutToggle() {
        this.elements.layoutButtons.forEach(btn => {
            btn.addEventListener('click', () => this.applyLayout(btn.dataset.layout));
        });
        // A tiny pre-paint script in <head> already sets data-layout="classic"
        // when needed; this syncs the button state and the canvas geometry.
        this.applyLayout(this.storage.getLayout(), { persist: false });
    }

    /**
     * Switch the layout ('classic' or 'fill'), reflect it on the toggle,
     * persist it, and re-fit the board.
     */
    applyLayout(mode, { persist = true } = {}) {
        const value = mode === 'classic' ? 'classic' : 'fill';
        document.documentElement.setAttribute('data-layout', value);
        if (persist) this.storage.setLayout(value);

        this.elements.layoutButtons.forEach(btn => {
            const active = btn.dataset.layout === value;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        // The container size changes with the layout — re-fit on the next frame.
        requestAnimationFrame(() => this.refreshViewport());
    }

    /**
     * Setup responsive behavior
     */
    setupResponsive() {
        let resizeFrame = null;
        const resize = () => {
            cancelAnimationFrame(resizeFrame);
            resizeFrame = requestAnimationFrame(() => this.refreshViewport());
        };

        if ('ResizeObserver' in window) {
            this.resizeObserver = new ResizeObserver(resize);
            this.resizeObserver.observe(this.elements.gameContainer);
        } else {
            window.addEventListener('resize', resize);
        }
        resize();

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && this.game.state === 'playing') {
                this.handleMenuPress();
            }
        });
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
