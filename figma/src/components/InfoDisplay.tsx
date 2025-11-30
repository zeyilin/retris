interface InfoDisplayProps {
  label: string;
  value: string | number;
  variant?: 'small' | 'large';
  children?: React.ReactNode;
}

export function InfoDisplay({ label, value, variant = 'small', children }: InfoDisplayProps) {
  return (
    <div className="w-full">
      <div 
        className="uppercase text-[11px] tracking-[2px] mb-2"
        style={{ 
          fontWeight: 500,
          color: 'var(--text-secondary)' 
        }}
      >
        {label}
      </div>
      <div 
        className={`w-full bg-[var(--bg-grid)] rounded-[var(--radius-inset)] flex items-center justify-center ${variant === 'large' ? 'h-20' : 'h-12'}`}
        style={{
          boxShadow: 'var(--shadow-inset)'
        }}
      >
        {children || (
          <div 
            className="text-2xl md:text-2xl"
            style={{ fontWeight: 600 }}
          >
            {value}
          </div>
        )}
      </div>
    </div>
  );
}
