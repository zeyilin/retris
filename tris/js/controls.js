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
        this.gesturePiece = null;
        this.axis = null;
        this.dragX = 0;
        this.dragY = 0;
        this.trail = [];
        this.cellSize = 23;

        this.canvas = document.getElementById('game-canvas');
        this.surface = document.getElementById('app');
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

    /**
     * The whole screen is the touch surface, letterbox and rail included, so a
     * thumb can steer from below the board without covering it.
     */
    setupPointerControls() {
        if (!this.surface) return;
        this.surface.addEventListener('pointerdown', event => this.handlePointerDown(event));
        this.surface.addEventListener('pointermove', event => this.handlePointerMove(event));
        this.surface.addEventListener('pointerup', event => this.handlePointerUp(event));
        this.surface.addEventListener('pointercancel', event => {
            // The system took the touch over; that is never a tap or a flick.
            if (event.pointerId === this.pointerId) this.pointerId = null;
        });
    }

    updateCellSize() {
        const width = this.canvas ? this.canvas.getBoundingClientRect().width : 0;
        if (width) this.cellSize = width / 10;
    }

    handlePointerDown(event) {
        if (!this.enabled || this.game.state !== 'playing') return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        if (event.target.closest('button, input')) return;
        // One finger steers at a time. A new primary pointer means every
        // earlier touch has ended, even if its pointerup never arrived.
        if (this.pointerId !== null && !event.isPrimary) return;

        this.updateCellSize();
        this.pointerId = event.pointerId;
        this.gesturePiece = this.game.currentPiece;
        this.axis = null;
        this.pointerStartX = event.clientX;
        this.pointerStartY = event.clientY;
        this.pointerStartTime = event.timeStamp;
        this.dragX = 0;
        this.dragY = 0;
        this.trail = [{ x: event.clientX, y: event.clientY, t: event.timeStamp }];
        this.surface.setPointerCapture?.(event.pointerId);
        event.preventDefault();
    }

    handlePointerMove(event) {
        if (event.pointerId !== this.pointerId || this.game.state !== 'playing') return;
        const last = this.trail[this.trail.length - 1];
        this.dragX += event.clientX - last.x;
        this.dragY += event.clientY - last.y;
        this.trackPointer(event);
        event.preventDefault();

        // Commit to one axis at a time so a thumb's natural arc neither
        // soft-drops while steering nor nudges sideways while dropping.
        if (!this.axis) {
            if (Math.hypot(this.dragX, this.dragY) < this.tapSlop()) return;
            this.axis = Math.abs(this.dragX) >= Math.abs(this.dragY) ? 'x' : 'y';
        } else if (this.axis === 'x' && this.dragY > this.cellSize) {
            this.axis = 'y';
            this.dragX = 0;
        } else if (this.axis === 'y' && Math.abs(this.dragX) > this.cellSize) {
            this.axis = 'x';
            this.dragY = 0;
        }

        if (this.axis === 'x') this.steer();
        else this.pull();
    }

    steer() {
        const step = this.cellSize * .75;
        while (Math.abs(this.dragX) >= step) {
            const direction = Math.sign(this.dragX);
            if (direction > 0) this.game.moveRight();
            else this.game.moveLeft();
            this.dragX -= direction * step;
            this.dragY = 0;
        }
        this.dragY = Math.max(0, this.dragY);
    }

    pull() {
        const step = this.cellSize * .5;
        while (this.dragY >= step) {
            // Once the held piece has landed, the same drag must not send the
            // next one down after it.
            if (this.game.currentPiece === this.gesturePiece) this.game.softDrop();
            this.dragY -= step;
            this.dragX = 0;
        }
        this.dragY = Math.max(0, this.dragY);
    }

    handlePointerUp(event) {
        if (event.pointerId !== this.pointerId) return;
        this.pointerId = null;
        event.preventDefault();
        if (this.game.state !== 'playing') return;
        this.trackPointer(event);

        if (!this.axis) {
            const distance = Math.hypot(event.clientX - this.pointerStartX, event.clientY - this.pointerStartY);
            const elapsed = event.timeStamp - this.pointerStartTime;
            if (elapsed < 350 && distance < this.tapSlop() && this.game.rotate(1)) this.pulse(7);
            return;
        }

        // A flick is judged on its last moments, so dragging a piece into
        // place and then flicking works as one motion.
        const from = this.trail[0];
        const deltaX = event.clientX - from.x;
        const deltaY = event.clientY - from.y;
        const velocity = deltaY / Math.max(1, event.timeStamp - from.t);
        if (
            this.game.currentPiece === this.gesturePiece &&
            velocity > .6 &&
            deltaY > this.cellSize &&
            deltaY > Math.abs(deltaX) * 1.5
        ) {
            this.game.hardDrop();
            this.pulse(12);
        }
    }

    /** How far a finger may wander and still count as a tap. */
    tapSlop() {
        return Math.max(10, this.cellSize * .42);
    }

    /** Remember the last 100ms of movement. */
    trackPointer(event) {
        this.trail.push({ x: event.clientX, y: event.clientY, t: event.timeStamp });
        while (this.trail.length > 2 && event.timeStamp - this.trail[0].t > 100) this.trail.shift();
    }

    pulse(duration) {
        if (navigator.vibrate) navigator.vibrate(duration);
    }

    destroy() {
        this.clearAllRepeats();
        this.enabled = false;
    }
}
