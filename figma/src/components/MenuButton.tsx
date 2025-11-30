interface MenuButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'outline';
  disabled?: boolean;
}

export function MenuButton({ onClick, children, variant = 'primary', disabled = false }: MenuButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full h-12 rounded-[var(--radius-button)] uppercase tracking-[2px] text-sm
        transition-all duration-150 ease-out
        ${variant === 'primary' 
          ? 'text-white shadow-[var(--shadow-container-glow)]' 
          : 'border border-white bg-transparent text-white'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-[0_0_10px_rgba(255,255,255,0.2)]'}
        active:scale-[0.98]
      `}
      style={variant === 'primary' ? {
        background: 'linear-gradient(180deg, var(--metal-light) 0%, var(--metal-mid) 50%, var(--metal-dark) 100%)',
        fontWeight: 500
      } : {
        fontWeight: 500
      }}
    >
      {children}
    </button>
  );
}
