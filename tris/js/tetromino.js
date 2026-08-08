// tetromino.js - Tetromino Definitions and Rotation

const TETROMINOES = {
    I: {
        color: '#27c9ed',
        colorName: 'cyan',
        rotations: [
            [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
            [[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]],
            [[0,0,0,0],[0,0,0,0],[1,1,1,1],[0,0,0,0]],
            [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]]
        ]
    },
    O: {
        color: '#ffd20e',
        colorName: 'yellow',
        rotations: [
            [[1,1],[1,1]]
        ]
    },
    T: {
        color: '#8a53dc',
        colorName: 'purple',
        rotations: [
            [[0,1,0],[1,1,1],[0,0,0]],
            [[0,1,0],[0,1,1],[0,1,0]],
            [[0,0,0],[1,1,1],[0,1,0]],
            [[0,1,0],[1,1,0],[0,1,0]]
        ]
    },
    S: {
        color: '#55dc2d',
        colorName: 'green',
        rotations: [
            [[0,1,1],[1,1,0],[0,0,0]],
            [[0,1,0],[0,1,1],[0,0,1]],
            [[0,0,0],[0,1,1],[1,1,0]],
            [[1,0,0],[1,1,0],[0,1,0]]
        ]
    },
    Z: {
        color: '#ed3d58',
        colorName: 'red',
        rotations: [
            [[1,1,0],[0,1,1],[0,0,0]],
            [[0,0,1],[0,1,1],[0,1,0]],
            [[0,0,0],[1,1,0],[0,1,1]],
            [[0,1,0],[1,1,0],[1,0,0]]
        ]
    },
    J: {
        color: '#2864d9',
        colorName: 'blue',
        rotations: [
            [[1,0,0],[1,1,1],[0,0,0]],
            [[0,1,1],[0,1,0],[0,1,0]],
            [[0,0,0],[1,1,1],[0,0,1]],
            [[0,1,0],[0,1,0],[1,1,0]]
        ]
    },
    L: {
        color: '#ff7436',
        colorName: 'orange',
        rotations: [
            [[0,0,1],[1,1,1],[0,0,0]],
            [[0,1,0],[0,1,0],[0,1,1]],
            [[0,0,0],[1,1,1],[1,0,0]],
            [[1,1,0],[0,1,0],[0,1,0]]
        ]
    }
};

// Unlike later guideline Tetris games, Tris did not permanently bind a
// tetromino shape to one color. The changing candy-color combinations are a
// small but unmistakable part of the original game's character.
const TRIS_BLOCK_COLORS = [
    { color: '#27c9ed', name: 'cyan' },
    { color: '#ffd20e', name: 'yellow' },
    { color: '#8a53dc', name: 'purple' },
    { color: '#55dc2d', name: 'green' },
    { color: '#ed3d58', name: 'red' },
    { color: '#2864d9', name: 'blue' },
    { color: '#ff7436', name: 'orange' }
];

// SRS (Super Rotation System) wall kick data
const WALL_KICKS = {
    'JLSTZ': {
        '0->1': [[0,0], [-1,0], [-1,1], [0,-2], [-1,-2]],
        '1->2': [[0,0], [1,0], [1,-1], [0,2], [1,2]],
        '2->3': [[0,0], [1,0], [1,1], [0,-2], [1,-2]],
        '3->0': [[0,0], [-1,0], [-1,-1], [0,2], [-1,2]],
        '1->0': [[0,0], [1,0], [1,1], [0,-2], [1,-2]],
        '2->1': [[0,0], [-1,0], [-1,-1], [0,2], [-1,2]],
        '3->2': [[0,0], [-1,0], [-1,1], [0,-2], [-1,-2]],
        '0->3': [[0,0], [1,0], [1,-1], [0,2], [1,2]]
    },
    'I': {
        '0->1': [[0,0], [-2,0], [1,0], [-2,-1], [1,2]],
        '1->2': [[0,0], [-1,0], [2,0], [-1,2], [2,-1]],
        '2->3': [[0,0], [2,0], [-1,0], [2,1], [-1,-2]],
        '3->0': [[0,0], [1,0], [-2,0], [1,-2], [-2,1]],
        '1->0': [[0,0], [2,0], [-1,0], [2,1], [-1,-2]],
        '2->1': [[0,0], [1,0], [-2,0], [1,-2], [-2,1]],
        '3->2': [[0,0], [-2,0], [1,0], [-2,-1], [1,2]],
        '0->3': [[0,0], [-1,0], [2,0], [-1,2], [2,-1]]
    }
};

class Tetromino {
    constructor(type) {
        this.type = type;
        this.rotationIndex = 0;
        this.shape = deepClone(TETROMINOES[type].rotations[0]);
        const colorChoice = TRIS_BLOCK_COLORS[Math.floor(Math.random() * TRIS_BLOCK_COLORS.length)];
        this.color = colorChoice.color;
        this.colorName = colorChoice.name;

        // Starting position (centered at top)
        this.x = type === 'O' ? 4 : 3;
        this.y = type === 'I' ? -1 : 0;
    }

    /**
     * Get the shape for a specific rotation
     */
    getRotation(index) {
        const rotations = TETROMINOES[this.type].rotations;
        return rotations[index % rotations.length];
    }

    /**
     * Rotate the tetromino
     */
    rotate(direction = 1) {
        const rotations = TETROMINOES[this.type].rotations;
        const newIndex = (this.rotationIndex + direction + rotations.length) % rotations.length;
        this.rotationIndex = newIndex;
        this.shape = deepClone(rotations[newIndex]);
    }

    /**
     * Get wall kicks for a rotation attempt
     */
    getWallKicks(fromRotation, toRotation) {
        // O piece doesn't need wall kicks
        if (this.type === 'O') return [[0, 0]];

        const kickData = this.type === 'I' ? WALL_KICKS['I'] : WALL_KICKS['JLSTZ'];
        const key = `${fromRotation}->${toRotation}`;
        return kickData[key] || [[0, 0]];
    }

    /**
     * Get the bounding box of the tetromino
     */
    getBounds() {
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        for (let row = 0; row < this.shape.length; row++) {
            for (let col = 0; col < this.shape[row].length; col++) {
                if (this.shape[row][col]) {
                    minX = Math.min(minX, col);
                    maxX = Math.max(maxX, col);
                    minY = Math.min(minY, row);
                    maxY = Math.max(maxY, row);
                }
            }
        }

        return { minX, maxX, minY, maxY };
    }
}

/**
 * Bag randomizer for fair piece distribution
 */
class BagRandomizer {
    constructor() {
        this.bag = [];
        this.refillBag();
    }

    refillBag() {
        this.bag = Object.keys(TETROMINOES);
        // Fisher-Yates shuffle
        for (let i = this.bag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
        }
    }

    next() {
        if (this.bag.length === 0) {
            this.refillBag();
        }
        return this.bag.pop();
    }

    peek() {
        if (this.bag.length === 0) {
            this.refillBag();
        }
        return this.bag[this.bag.length - 1];
    }
}

/**
 * Get a random tetromino (simple version without bag)
 */
function getRandomTetromino() {
    const types = Object.keys(TETROMINOES);
    const randomType = types[Math.floor(Math.random() * types.length)];
    return new Tetromino(randomType);
}
