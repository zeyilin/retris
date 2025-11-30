interface MenuItemProps {
  onClick: () => void;
  children: React.ReactNode;
}

export function MenuItem({ onClick, children }: MenuItemProps) {
  return (
    <button
      onClick={onClick}
      className="
        text-2xl md:text-[28px] lowercase
        transition-all duration-150 ease-out
        hover:scale-[1.02] hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]
        active:scale-100
      "
      style={{
        fontWeight: 300,
        color: 'var(--text-primary)'
      }}
    >
      {children}
    </button>
  );
}
