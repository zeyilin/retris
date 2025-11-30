interface SegmentedControlProps {
  options: string[];
  selected: string;
  onChange: (option: string) => void;
}

export function SegmentedControl({ options, selected, onChange }: SegmentedControlProps) {
  return (
    <div 
      className="inline-flex rounded-[var(--radius-button)] p-1 border"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: '#333',
      }}
    >
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onChange(option)}
          className={`
            px-6 py-2 rounded-[var(--radius-button)] uppercase text-sm tracking-wider
            transition-all duration-150
            ${selected === option ? 'text-white' : 'text-gray-400'}
          `}
          style={{
            fontWeight: 500,
            background: selected === option 
              ? 'linear-gradient(180deg, var(--metal-light) 0%, var(--metal-mid) 50%, var(--metal-dark) 100%)'
              : 'transparent',
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
