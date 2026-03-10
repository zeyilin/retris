// renderer.js - Canvas Rendering

class Renderer {
    constructor(canvas, nextCanvas, nextCanvasMobile = null) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.nextCanvas = nextCanvas;
        this.nextCtx = nextCanvas.getContext('2d');
        this.nextCanvasMobile = nextCanvasMobile;
        this.nextCtxMobile = nextCanvasMobile ? nextCanvasMobile.getContext('2d') : null;

        this.cellSize = 28;
        this.boardWidth = 10;
        this.boardHeight = 20;

        // Dark board colors matching original Tris
        this.colors = {
            background: '#181818',
            gridLineLight: '#222222',
            gridLineDark: '#141414'
        };

        this.updateCanvasSize();
    }

    /**
     * Set cell size and update canvas dimensions
     */
    setCellSize(size) {
        this.cellSize = size;
        this.updateCanvasSize();
    }

    /**
     * Update canvas dimensions based on cell size
     */
    updateCanvasSize() {
        this.canvas.width = this.boardWidth * this.cellSize;
        this.canvas.height = this.boardHeight * this.cellSize;

        // Update container size to match
        const container = this.canvas.parentElement;
        if (container) {
            container.style.width = `${this.canvas.width}px`;
            container.style.height = `${this.canvas.height}px`;
        }
    }

    /**
     * Clear the canvas
     */
    clear() {
        this.ctx.fillStyle = this.colors.background;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawGrid();
    }

    /**
     * Draw the grid - textured dark tiles like original Tris
     */
    drawGrid() {
        const size = this.cellSize;

        // Draw each cell as a subtle dark tile
        for (let y = 0; y < this.boardHeight; y++) {
            for (let x = 0; x < this.boardWidth; x++) {
                const px = x * size;
                const py = y * size;

                // Alternate subtle shade for texture
                const isAlt = (x + y) % 2 === 0;
                this.ctx.fillStyle = isAlt ? '#1c1c1c' : '#191919';
                this.ctx.fillRect(px, py, size, size);

                // Subtle top/left highlight per cell
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
                this.ctx.fillRect(px, py, size, 1);
                this.ctx.fillRect(px, py, 1, size);

                // Subtle bottom/right shadow per cell
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
                this.ctx.fillRect(px, py + size - 1, size, 1);
                this.ctx.fillRect(px + size - 1, py, 1, size);
            }
        }
    }

    /**
     * Draw a single block - beveled flat style matching original Tris
     */
    drawBlock(x, y, color, isGhost = false, ctx = this.ctx) {
        const size = this.cellSize;
        const px = x * size;
        const py = y * size;

        ctx.save();

        if (isGhost) {
            ctx.globalAlpha = 0.2;
        }

        // Main block fill - solid bright color
        ctx.fillStyle = color;
        ctx.fillRect(px + 1, py + 1, size - 2, size - 2);

        // Bevel: bright top edge
        ctx.fillStyle = this.lightenColor(color, 80);
        ctx.fillRect(px + 1, py + 1, size - 2, 2);

        // Bevel: bright left edge
        ctx.fillStyle = this.lightenColor(color, 60);
        ctx.fillRect(px + 1, py + 1, 2, size - 2);

        // Bevel: dark bottom edge
        ctx.fillStyle = this.darkenColor(color, 60);
        ctx.fillRect(px + 1, py + size - 3, size - 2, 2);

        // Bevel: dark right edge
        ctx.fillStyle = this.darkenColor(color, 50);
        ctx.fillRect(px + size - 3, py + 1, 2, size - 2);

        // Inner shine - subtle lighter center area
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(px + 3, py + 3, size - 6, size - 6);

        // Top-left corner extra bright pixel
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(px + 1, py + 1, 1, 1);

        ctx.restore();
    }

    /**
     * Lighten a hex color
     */
    lightenColor(hex, amount) {
        const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + amount);
        const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + amount);
        const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + amount);
        return `rgb(${r}, ${g}, ${b})`;
    }

    /**
     * Darken a hex color
     */
    darkenColor(hex, amount) {
        const r = Math.max(0, parseInt(hex.slice(1, 3), 16) - amount);
        const g = Math.max(0, parseInt(hex.slice(3, 5), 16) - amount);
        const b = Math.max(0, parseInt(hex.slice(5, 7), 16) - amount);
        return `rgb(${r}, ${g}, ${b})`;
    }

    /**
     * Draw the board (placed blocks)
     */
    drawBoard(board) {
        for (let y = 0; y < board.height; y++) {
            for (let x = 0; x < board.width; x++) {
                const color = board.grid[y][x];
                if (color) {
                    this.drawBlock(x, y, color);
                }
            }
        }
    }

    /**
     * Draw a tetromino (current piece or ghost)
     */
    drawTetromino(tetromino, ghostY = null) {
        if (!tetromino) return;

        // Draw ghost piece first (underneath)
        if (ghostY !== null && ghostY !== tetromino.y) {
            for (let row = 0; row < tetromino.shape.length; row++) {
                for (let col = 0; col < tetromino.shape[row].length; col++) {
                    if (tetromino.shape[row][col]) {
                        const y = ghostY + row;
                        if (y >= 0) {
                            this.drawBlock(
                                tetromino.x + col,
                                y,
                                tetromino.color,
                                true
                            );
                        }
                    }
                }
            }
        }

        // Draw actual piece
        for (let row = 0; row < tetromino.shape.length; row++) {
            for (let col = 0; col < tetromino.shape[row].length; col++) {
                if (tetromino.shape[row][col]) {
                    const y = tetromino.y + row;
                    if (y >= 0) {
                        this.drawBlock(
                            tetromino.x + col,
                            y,
                            tetromino.color
                        );
                    }
                }
            }
        }
    }

    /**
     * Draw the next piece preview
     */
    drawNextPiece(tetromino) {
        if (!tetromino) return;

        // Draw on desktop canvas
        this.drawNextPieceOnCanvas(tetromino, this.nextCanvas, this.nextCtx, 18);

        // Draw on mobile canvas if available
        if (this.nextCanvasMobile && this.nextCtxMobile) {
            this.drawNextPieceOnCanvas(tetromino, this.nextCanvasMobile, this.nextCtxMobile, 7);
        }
    }

    /**
     * Draw next piece on a specific canvas - beveled style
     */
    drawNextPieceOnCanvas(tetromino, canvas, ctx, blockSize) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const shape = tetromino.shape;

        // Calculate bounds to center the piece
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    minX = Math.min(minX, col);
                    maxX = Math.max(maxX, col);
                    minY = Math.min(minY, row);
                    maxY = Math.max(maxY, row);
                }
            }
        }

        const pieceWidth = (maxX - minX + 1) * blockSize;
        const pieceHeight = (maxY - minY + 1) * blockSize;
        const offsetX = (canvas.width - pieceWidth) / 2 - minX * blockSize;
        const offsetY = (canvas.height - pieceHeight) / 2 - minY * blockSize;

        const color = tetromino.color;

        for (let row = 0; row < shape.length; row++) {
            for (let col = 0; col < shape[row].length; col++) {
                if (shape[row][col]) {
                    const x = offsetX + col * blockSize;
                    const y = offsetY + row * blockSize;

                    // Main fill
                    ctx.fillStyle = color;
                    ctx.fillRect(x + 1, y + 1, blockSize - 2, blockSize - 2);

                    // Bevel highlight
                    ctx.fillStyle = this.lightenColor(color, 70);
                    ctx.fillRect(x + 1, y + 1, blockSize - 2, 2);
                    ctx.fillStyle = this.lightenColor(color, 50);
                    ctx.fillRect(x + 1, y + 1, 2, blockSize - 2);

                    // Bevel shadow
                    ctx.fillStyle = this.darkenColor(color, 50);
                    ctx.fillRect(x + 1, y + blockSize - 3, blockSize - 2, 2);
                    ctx.fillRect(x + blockSize - 3, y + 1, 2, blockSize - 2);
                }
            }
        }
    }

    /**
     * Main render function
     */
    render(game) {
        // Clear and draw grid
        this.clear();

        // Draw placed blocks
        this.drawBoard(game.board);

        // Draw current piece with ghost
        if (game.currentPiece && game.state === 'playing') {
            const ghostY = game.getGhostY();
            this.drawTetromino(game.currentPiece, ghostY);
        } else if (game.currentPiece && game.state === 'paused') {
            this.drawTetromino(game.currentPiece);
        }

        // Draw next piece preview
        if (game.nextPiece) {
            this.drawNextPiece(game.nextPiece);
        }
    }

    /**
     * Draw line clear animation
     */
    drawLineClearAnimation(rows, progress) {
        this.ctx.save();

        for (const row of rows) {
            const y = row * this.cellSize;
            const height = this.cellSize;

            this.ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * (1 - progress)})`;
            this.ctx.fillRect(0, y, this.canvas.width, height);
        }

        this.ctx.restore();
    }
}
