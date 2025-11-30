import { Block } from './Block';

interface GameBoardProps {
  cellSize?: number;
  showGrid?: boolean;
}

export function GameBoard({ cellSize = 28, showGrid = true }: GameBoardProps) {
  const columns = 10;
  const rows = 20;
  
  // Realistic Tetris game state for wireframe
  const mockBoard: Array<Array<'cyan' | 'yellow' | 'purple' | 'green' | 'red' | 'blue' | 'orange' | null>> = 
    Array(rows).fill(null).map(() => Array(columns).fill(null));
  
  // Track which cells are ghost pieces (semi-transparent preview)
  const ghostCells = new Set<string>();
  
  // Bottom rows with realistic Tetris patterns (near complete lines with gaps)
  // Row 19 (bottom) - almost complete with one gap
  mockBoard[19] = ['cyan', 'cyan', 'red', 'red', 'yellow', 'yellow', 'blue', 'blue', 'green', null];
  
  // Row 18 - complete line (would clear in real game)
  mockBoard[18] = ['orange', 'orange', 'purple', 'purple', 'purple', 'cyan', 'cyan', 'green', 'green', 'green'];
  
  // Row 17 - partial with realistic gaps
  mockBoard[17] = ['blue', 'blue', 'blue', 'blue', null, null, 'red', 'red', 'orange', 'orange'];
  
  // Row 16 - some placed pieces
  mockBoard[16] = [null, null, null, null, null, null, 'yellow', 'yellow', null, null];
  
  // Row 15 - scattered pieces
  mockBoard[15] = [null, null, null, null, null, null, 'purple', 'purple', null, null];
  
  // Active piece falling (T-piece in purple) at row 3-4
  // T-piece shape:
  //  [X]
  // [X][X][X]
  mockBoard[3][5] = 'purple';
  mockBoard[4][4] = 'purple';
  mockBoard[4][5] = 'purple';
  mockBoard[4][6] = 'purple';
  
  // Ghost piece (landing preview) at bottom - same T-piece shape
  // This shows where the piece would land
  const ghostRow = 13;
  mockBoard[ghostRow][5] = 'purple';
  mockBoard[ghostRow + 1][4] = 'purple';
  mockBoard[ghostRow + 1][5] = 'purple';
  mockBoard[ghostRow + 1][6] = 'purple';
  
  // Mark ghost cells
  ghostCells.add(`${ghostRow}-5`);
  ghostCells.add(`${ghostRow + 1}-4`);
  ghostCells.add(`${ghostRow + 1}-5`);
  ghostCells.add(`${ghostRow + 1}-6`);

  return (
    <div 
      className="relative border-2 rounded-[var(--radius-container)]"
      style={{
        borderColor: '#333',
        backgroundColor: 'var(--bg-grid)',
        width: `${columns * cellSize}px`,
        height: `${rows * cellSize}px`,
      }}
    >
      {/* Grid */}
      <div className="absolute inset-0 grid" style={{
        gridTemplateColumns: `repeat(${columns}, ${cellSize}px)`,
        gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
      }}>
        {mockBoard.map((row, rowIndex) => 
          row.map((cell, colIndex) => {
            const isGhost = ghostCells.has(`${rowIndex}-${colIndex}`);
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className="relative flex items-center justify-center"
                style={{
                  borderRight: showGrid && colIndex < columns - 1 ? '1px solid var(--grid-line)' : 'none',
                  borderBottom: showGrid && rowIndex < rows - 1 ? '1px solid var(--grid-line)' : 'none',
                }}
              >
                {cell && <Block color={cell} size={cellSize - 2} ghost={isGhost} />}
                {!cell && showGrid && (
                  <div 
                    className="w-1 h-1 rounded-full"
                    style={{ backgroundColor: 'var(--grid-line)' }}
                  />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}