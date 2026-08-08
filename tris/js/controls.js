// controls.js - Direct manipulation inspired by Tris' original touch model.

class Controls {
    constructor(game) {
        this.game = game;
        this.enabled = true;
        this.repeatDelay = 170;
        this.repeatRate = 52;
        this.repeatTimers = {};
        this.keysDown = new Set();

        this.pointerId = null;
        this.pointerStartX = 0;
        this.pointerStartY = 0;
        this.pointerStartTime = 0;
        this.lastPointerX = 0;
        this.lastPointerY = 0;
        this.dragAccumulatorX = 0;
        this.dragAccumulatorY = 0;
        this.cellSize = 23;

        this.canvas = document.getElementById('game-canvas');
        this.setupKeyboardControls();
        this.setupPointerControls();
        this.updateCellSize();
    }

    setEnabled(enabled) {
        this.enabled = enabled;
        if (!enabled) this.clearAllRepeats();
    }

    clearAllRepeats() {
        Object.values(this.repeatTimers).forEach(timer => {
            clearTimeout(timer);
            clearInterval(timer);
        });
        this.repeatTimers = {};
        this.keysDown.clear();
    }

    setupKeyboardControls() {
        document.addEventListener('keydown', event => this.handleKeyDown(event));
        document.addEventListener('keyup', event => this.handleKeyUp(event));
        window.addEventListener('blur', () => this.clearAllRepeats());
    }

    handleKeyDown(event) {
        if (event.code === 'Escape') {
            if (this.game.state === 'playing' || this.game.state === 'paused') {
                event.preventDefault();
                document.getElementById('menu-btn')?.click();
            }
            return;
        }

        if (event.code === 'KeyP') {
            const gameScreenIsVisible = document.getElementById('screen-game')?.classList.contains('active');
            if (gameScreenIsVisible && (this.game.state === 'playing' || this.game.state === 'paused')) {
                event.preventDefault();
                this.game.pause();
            }
            return;
        }

        if (!this.enabled || this.game.state !== 'playing') return;
        const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space', 'KeyA', 'KeyD', 'KeyS', 'KeyW', 'KeyZ'];
        if (!gameKeys.includes(event.code)) return;
        event.preventDefault();
        if (this.keysDown.has(event.code)) return;

        this.handleKeyAction(event.code);
        if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'KeyA', 'KeyD', 'KeyS'].includes(event.code)) {
            this.keysDown.add(event.code);
            this.setupKeyRepeat(event.code);
        }
    }

    handleKeyUp(event) {
        this.keysDown.delete(event.code);
        if (this.repeatTimers[event.code]) {
            clearTimeout(this.repeatTimers[event.code]);
            clearInterval(this.repeatTimers[event.code]);
            delete this.repeatTimers[event.code];
        }
    }

    setupKeyRepeat(code) {
        this.repeatTimers[code] = setTimeout(() => {
            this.repeatTimers[code] = setInterval(() => {
                if (this.keysDown.has(code) && this.game.state === 'playing') {
                    this.handleKeyAction(code);
                }
            }, this.repeatRate);
        }, this.repeatDelay);
    }

    handleKeyAction(code) {
        if (code === 'ArrowLeft' || code === 'KeyA') this.game.moveLeft();
        if (code === 'ArrowRight' || code === 'KeyD') this.game.moveRight();
        if (code === 'ArrowDown' || code === 'KeyS') this.game.softDrop();
        if (code === 'ArrowUp' || code === 'KeyW') this.game.rotate(1);
        if (code === 'KeyZ') this.game.rotate(-1);
        if (code === 'Space') this.game.hardDrop();
    }

    setupPointerControls() {
        if (!this.canvas) return;
        this.canvas.addEventListener('pointerdown', event => this.handlePointerDown(event));
        this.canvas.addEventListener('pointermove', event => this.handlePointerMove(event));
        this.canvas.addEventListener('pointerup', event => this.handlePointerEnd(event));
        this.canvas.addEventListener('pointercancel', event => this.handlePointerEnd(event));
    }

    updateCellSize() {
        if (this.canvas) {
            const width = this.canvas.getBoundingClientRect().width;
            if (width) this.cellSize = width / 10;
        }
    }

    handlePointerDown(event) {
        if (!this.enabled || this.game.state !== 'playing' || !event.isPrimary) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;

        this.updateCellSize();
        this.pointerId = event.pointerId;
        this.pointerStartX = this.lastPointerX = event.clientX;
        this.pointerStartY = this.lastPointerY = event.clientY;
        this.pointerStartTime = performance.now();
        this.dragAccumulatorX = 0;
        this.dragAccumulatorY = 0;
        this.canvas.setPointerCapture?.(event.pointerId);
        event.preventDefault();
    }

    handlePointerMove(event) {
        if (event.pointerId !== this.pointerId || this.game.state !== 'playing') return;
        const deltaX = event.clientX - this.lastPointerX;
        const deltaY = event.clientY - this.lastPointerY;
        this.dragAccumulatorX += deltaX;
        this.dragAccumulatorY += deltaY;

        const moveThreshold = this.cellSize * .54;
        while (this.dragAccumulatorX >= moveThreshold) {
            this.game.moveRight();
            this.dragAccumulatorX -= moveThreshold;
        }
        while (this.dragAccumulatorX <= -moveThreshold) {
            this.game.moveLeft();
            this.dragAccumulatorX += moveThreshold;
        }

        const dropThreshold = this.cellSize * .48;
        while (this.dragAccumulatorY >= dropThreshold) {
            this.game.softDrop();
            this.dragAccumulatorY -= dropThreshold;
        }
        if (this.dragAccumulatorY < 0) this.dragAccumulatorY = 0;

        this.lastPointerX = event.clientX;
        this.lastPointerY = event.clientY;
        event.preventDefault();
    }

    handlePointerEnd(event) {
        if (event.pointerId !== this.pointerId) return;
        const elapsed = Math.max(1, performance.now() - this.pointerStartTime);
        const deltaX = event.clientX - this.pointerStartX;
        const deltaY = event.clientY - this.pointerStartY;
        const distance = Math.hypot(deltaX, deltaY);

        if (this.game.state === 'playing') {
            if (elapsed < 260 && distance < this.cellSize * .42) {
                if (this.game.rotate(1)) this.pulse(7);
            } else {
                const downwardVelocity = deltaY / elapsed;
                const flickThreshold = Math.max(.48, this.cellSize / 82);
                if (deltaY > this.cellSize * 2 && downwardVelocity > flickThreshold) {
                    this.game.hardDrop();
                    this.pulse(12);
                }
            }
        }

        this.canvas.releasePointerCapture?.(event.pointerId);
        this.pointerId = null;
        event.preventDefault();
    }

    pulse(duration) {
        if (navigator.vibrate) navigator.vibrate(duration);
    }

    destroy() {
        this.clearAllRepeats();
        this.enabled = false;
    }
}
