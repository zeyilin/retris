import { ArrowLeft, ArrowRight, ArrowDown, RotateCw, ChevronsDown } from 'lucide-react';

interface TouchControlsProps {
  onMove: (direction: 'left' | 'right' | 'down') => void;
  onRotate: () => void;
  onDrop: () => void;
}

export function TouchControls({ onMove, onRotate, onDrop }: TouchControlsProps) {
  const buttonClass = `
    w-16 h-16 rounded-lg flex items-center justify-center
    active:scale-95 transition-transform
    border border-gray-600
  `;

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-center gap-4">
        <button
          onClick={() => onMove('left')}
          className={buttonClass}
          style={{
            background: 'linear-gradient(180deg, var(--metal-light) 0%, var(--metal-dark) 100%)',
          }}
        >
          <ArrowLeft className="w-8 h-8" />
        </button>
        
        <button
          onClick={onRotate}
          className={buttonClass}
          style={{
            background: 'linear-gradient(180deg, var(--metal-light) 0%, var(--metal-dark) 100%)',
          }}
        >
          <RotateCw className="w-8 h-8" />
        </button>
        
        <button
          onClick={() => onMove('down')}
          className={buttonClass}
          style={{
            background: 'linear-gradient(180deg, var(--metal-light) 0%, var(--metal-dark) 100%)',
          }}
        >
          <ArrowDown className="w-8 h-8" />
        </button>
        
        <button
          onClick={() => onMove('right')}
          className={buttonClass}
          style={{
            background: 'linear-gradient(180deg, var(--metal-light) 0%, var(--metal-dark) 100%)',
          }}
        >
          <ArrowRight className="w-8 h-8" />
        </button>
      </div>
      
      <button
        onClick={onDrop}
        className="w-full h-16 rounded-[var(--radius-button)] flex items-center justify-center gap-2 active:scale-95 transition-transform"
        style={{
          background: 'linear-gradient(180deg, var(--metal-light) 0%, var(--metal-dark) 100%)',
          fontWeight: 500,
          letterSpacing: '2px',
        }}
      >
        <ChevronsDown className="w-6 h-6" />
        DROP
      </button>
    </div>
  );
}
