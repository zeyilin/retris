interface InputFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
}

export function InputField({ value, onChange, placeholder = '', maxLength }: InputFieldProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className="
        w-full h-12 px-4 rounded-[var(--radius-inset)]
        text-white placeholder-gray-500
        transition-all duration-200
        focus:ring-2 focus:ring-gray-600
      "
      style={{
        backgroundColor: 'var(--bg-grid)',
        border: '1px solid #333',
        fontWeight: 400,
        fontSize: '16px',
      }}
    />
  );
}
