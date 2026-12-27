// renderer.js - Retina-aware rendering for the original Tris visual language.

class Renderer {
    constructor(canvas, nextCanvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d', { alpha: false });
        this.nextCanvas = nextCanvas;
        this.nextCtx = nextCanvas.getContext('2d');
        this.boardWidth = 10;
        this.boardHeight = 20;
        this.logicalWidth = 230;
        this.logicalHeight = 460;
        this.nextLogicalWidth = 70;
        this.nextLogicalHeight = 77;
        this.cellSize = 23;
        this.pixelRatio = 1;
        this.boardTexture = null;
        this.sprites = new Map();
        this.geometry = '';
        this.updateCanvasSize();
    }

    /** Fit both canvases to the layout. Returns false if nothing changed. */
    updateCanvasSize() {
        const gameArea = this.canvas.closest('.game-area');
        const areaRect = gameArea ? gameArea.getBoundingClientRect() : null;
        const areaWidth = areaRect && areaRect.width ? areaRect.width : 230;
        const areaHeight = areaRect && areaRect.height ? areaRect.height : areaWidth * 2;

        // Contain the 10×20 board inside the available area with square cells,
        // so the whole playfield always fits whatever the area's aspect ratio
        // (full-width on phones, the 1:2 rail slot on desktop) and centers via
        // the flex .game-board-container.
        const cell = Math.max(1, Math.min(areaWidth / this.boardWidth, areaHeight / this.boardHeight));
        const width = cell * this.boardWidth;
        const height = cell * this.boardHeight;

        const nextRect = this.nextCanvas.parentElement.getBoundingClientRect();
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 3);

        const geometry = [cell, pixelRatio, nextRect.width, nextRect.height].join();
        if (geometry === this.geometry) return false;
        this.geometry = geometry;

        this.logicalWidth = width;
        this.logicalHeight = height;
        this.cellSize = cell;
        this.pixelRatio = pixelRatio;

        this.resizeCanvas(this.canvas, this.ctx, width, height, this.pixelRatio);

        this.nextLogicalWidth = nextRect.width || 70;
        this.nextLogicalHeight = nextRect.height || 77;
        this.resizeCanvas(
            this.nextCanvas,
            this.nextCtx,
            this.nextLogicalWidth,
            this.nextLogicalHeight,
            this.pixelRatio
        );

        // Rebuilt on the next render, so sitting on the menu costs nothing.
        this.boardTexture = null;
        this.sprites.clear();
        return true;
    }

    resizeCanvas(canvas, ctx, width, height, ratio) {
        const pixelWidth = Math.max(1, Math.round(width * ratio));
        const pixelHeight = Math.max(1, Math.round(height * ratio));
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
            canvas.width = pixelWidth;
            canvas.height = pixelHeight;
        }
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.imageSmoothingEnabled = true;
    }

    buildBoardTexture() {
        const texture = document.createElement('canvas');
        texture.width = this.canvas.width;
        texture.height = this.canvas.height;
        const ctx = texture.getContext('2d', { alpha: false });
        ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
        ctx.fillStyle = '#151718';
        ctx.fillRect(0, 0, this.logicalWidth, this.logicalHeight);

        const size = this.cellSize;
        for (let y = 0; y < this.boardHeight; y++) {
            for (let x = 0; x < this.boardWidth; x++) {
                const px = x * size;
                const py = y * size;
                const variance = ((x * 17 + y * 31) % 5) - 2;
                const shade = 25 + variance;
                const tileGradient = ctx.createLinearGradient(px, py, px + size, py + size);
                tileGradient.addColorStop(0, `rgb(${shade + 5},${shade + 6},${shade + 7})`);
                tileGradient.addColorStop(.52, `rgb(${shade + 1},${shade + 2},${shade + 3})`);
                tileGradient.addColorStop(1, `rgb(${shade - 3},${shade - 2},${shade - 1})`);
                ctx.fillStyle = tileGradient;
                ctx.fillRect(px, py, size, size);

                const edge = Math.max(.55, size * .025);
                ctx.fillStyle = 'rgba(255,255,255,.035)';
                ctx.fillRect(px, py, size, edge);
                ctx.fillRect(px, py, edge, size);
                ctx.fillStyle = 'rgba(0,0,0,.24)';
                ctx.fillRect(px, py + size - edge, size, edge);
                ctx.fillRect(px + size - edge, py, edge, size);

                // Deterministic pinpricks keep the charcoal surface from
                // looking like a modern flat checkerboard.
                ctx.fillStyle = 'rgba(255,255,255,.018)';
                const dotX = px + size * (.22 + ((x * 13 + y * 7) % 5) * .11);
                const dotY = py + size * (.2 + ((x * 5 + y * 11) % 6) * .1);
                ctx.fillRect(dotX, dotY, Math.max(.45, size * .018), Math.max(.45, size * .018));
            }
        }
        this.boardTexture = texture;
    }

    clearPhysical(canvas, ctx) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    clear() {
        if (!this.boardTexture) this.buildBoardTexture();
        this.ctx.drawImage(this.boardTexture, 0, 0, this.logicalWidth, this.logicalHeight);
    }

    roundedRect(ctx, x, y, width, height, radius) {
        const r = Math.min(radius, width / 2, height / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + width, y, x + width, y + height, r);
        ctx.arcTo(x + width, y + height, x, y + height, r);
        ctx.arcTo(x, y + height, x, y, r);
        ctx.arcTo(x, y, x + width, y, r);
        ctx.closePath();
    }

    /**
     * Stamp a block from a pre-rendered sprite. Painting the gradients and the
     * blurred shadow is slow on phones; each color and size is painted once.
     */
    drawBlock(ctx, px, py, size, color, opacity = 1) {
        const ratio = this.pixelRatio;
        const pad = Math.ceil(size * .25 * ratio);
        const key = `${color}|${size}|${opacity}`;
        let sprite = this.sprites.get(key);
        if (!sprite) {
            sprite = document.createElement('canvas');
            sprite.width = sprite.height = Math.ceil(size * ratio) + pad * 2;
            const spriteCtx = sprite.getContext('2d');
            spriteCtx.setTransform(ratio, 0, 0, ratio, pad, pad);
            this.paintGlossyBlock(spriteCtx, 0, 0, size, color, opacity);
            this.sprites.set(key, sprite);
        }
        // Snap to whole device pixels so the stamp stays sharp.
        ctx.drawImage(
            sprite,
            (Math.round(px * ratio) - pad) / ratio,
            (Math.round(py * ratio) - pad) / ratio,
            sprite.width / ratio,
            sprite.height / ratio
        );
    }

    paintGlossyBlock(ctx, px, py, size, color, opacity) {
        const gap = Math.max(.8, size * .045);
        const x = px + gap;
        const y = py + gap;
        const side = size - gap * 2;
        const radius = Math.max(1.4, size * .13);

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.shadowColor = 'rgba(0,0,0,.62)';
        ctx.shadowBlur = size * .11;
        ctx.shadowOffsetY = size * .055;

        const body = ctx.createLinearGradient(x, y, x, y + side);
        body.addColorStop(0, this.lightenColor(color, 66));
        body.addColorStop(.18, this.lightenColor(color, 25));
        body.addColorStop(.58, color);
        body.addColorStop(1, this.darkenColor(color, 38));
        this.roundedRect(ctx, x, y, side, side, radius);
        ctx.fillStyle = body;
        ctx.fill();

        ctx.shadowColor = 'transparent';
        this.roundedRect(ctx, x + size * .035, y + size * .035, side - size * .07, side - size * .07, radius * .78);
        ctx.strokeStyle = 'rgba(255,255,255,.34)';
        ctx.lineWidth = Math.max(.6, size * .025);
        ctx.stroke();

        ctx.save();
        this.roundedRect(ctx, x, y, side, side, radius);
        ctx.clip();
        const shine = ctx.createLinearGradient(0, y, 0, y + side * .56);
        shine.addColorStop(0, 'rgba(255,255,255,.54)');
        shine.addColorStop(.48, 'rgba(255,255,255,.13)');
        shine.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = shine;
        ctx.fillRect(x + side * .08, y + side * .05, side * .84, side * .52);
        ctx.restore();

        ctx.restore();
    }

    lightenColor(hex, amount) {
        const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + amount);
        const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + amount);
        const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + amount);
        return `rgb(${r}, ${g}, ${b})`;
    }

    darkenColor(hex, amount) {
        const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - amount);
        const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - amount);
        const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - amount);
        return `rgb(${r}, ${g}, ${b})`;
    }

    drawBoard(board) {
        for (let y = 0; y < board.height; y++) {
            for (let x = 0; x < board.width; x++) {
                const color = board.grid[y][x];
                if (color) {
                    this.drawBlock(this.ctx, x * this.cellSize, y * this.cellSize, this.cellSize, color);
                }
            }
        }
    }

    drawTetromino(tetromino) {
        if (!tetromino) return;
        for (let row = 0; row < tetromino.shape.length; row++) {
            for (let col = 0; col < tetromino.shape[row].length; col++) {
                if (!tetromino.shape[row][col]) continue;
                const y = tetromino.y + row;
                if (y < 0) continue;
                this.drawBlock(
                    this.ctx,
                    (tetromino.x + col) * this.cellSize,
                    y * this.cellSize,
                    this.cellSize,
                    tetromino.color
                );
            }
        }
    }

    drawNextPiece(tetromino) {
        if (!tetromino) return;
        const ctx = this.nextCtx;
        this.clearPhysical(this.nextCanvas, ctx);

        const shape = tetromino.shape;
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (!shape[row][col]) continue;
                minX = Math.min(minX, col);
                maxX = Math.max(maxX, col);
                minY = Math.min(minY, row);
                maxY = Math.max(maxY, row);
            }
        }

        const blockSize = Math.min(this.nextLogicalWidth / 4.6, this.nextLogicalHeight / 4.6);
        const pieceWidth = (maxX - minX + 1) * blockSize;
        const pieceHeight = (maxY - minY + 1) * blockSize;
        const offsetX = (this.nextLogicalWidth - pieceWidth) / 2 - minX * blockSize;
        const offsetY = (this.nextLogicalHeight - pieceHeight) / 2 - minY * blockSize;

        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    this.drawBlock(
                        ctx,
                        offsetX + col * blockSize,
                        offsetY + row * blockSize,
                        blockSize,
                        '#c5c5c2',
                        .88
                    );
                }
            }
        }
    }

    clearNextPiece() {
        this.clearPhysical(this.nextCanvas, this.nextCtx);
    }

    render(game) {
        this.clear();
        this.drawBoard(game.board);
        if (game.currentPiece && (game.state === 'playing' || game.state === 'paused')) {
            this.drawTetromino(game.currentPiece);
        }
        if (game.nextPiece && (game.state === 'playing' || game.state === 'paused')) {
            this.drawNextPiece(game.nextPiece);
        } else {
            this.clearNextPiece();
        }
    }
}
