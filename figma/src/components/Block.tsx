interface BlockProps {
  color: 'cyan' | 'yellow' | 'purple' | 'green' | 'red' | 'blue' | 'orange';
  size?: number;
  ghost?: boolean;
}

const colorMap = {
  cyan: 'var(--block-cyan)',
  yellow: 'var(--block-yellow)',
  purple: 'var(--block-purple)',
  green: 'var(--block-green)',
  red: 'var(--block-red)',
  blue: 'var(--block-blue)',
  orange: 'var(--block-orange)',
};

export function Block({ color, size = 28, ghost = false }: BlockProps) {
  const bgColor = colorMap[color];
  
  return (
    <div
      className="rounded-[var(--radius-block)]"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: bgColor,
        opacity: ghost ? 0.3 : 1,
        boxShadow: ghost ? 'none' : `
          var(--shadow-block-highlight),
          var(--shadow-block-shadow),
          0 0 8px ${bgColor}30
        `,
      }}
    />
  );
}
