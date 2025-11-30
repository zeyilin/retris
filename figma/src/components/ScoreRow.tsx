interface ScoreRowProps {
  rank: number;
  name: string;
  score: number;
  highlight?: boolean;
}

export function ScoreRow({ rank, name, score, highlight = false }: ScoreRowProps) {
  return (
    <div 
      className="flex justify-between items-center h-10 px-4 transition-colors"
      style={{
        backgroundColor: highlight 
          ? 'rgba(255, 255, 255, 0.1)' 
          : rank % 2 === 0 
            ? 'var(--bg-secondary)' 
            : '#1f1f1f',
      }}
    >
      <span className="text-lg" style={{ fontWeight: 400 }}>
        {rank}. {name}
      </span>
      <span 
        className="text-lg tabular-nums" 
        style={{ fontWeight: 400 }}
      >
        {score.toLocaleString()}
      </span>
    </div>
  );
}
