import { LABEL_CLASS, INPUT_CLASS, ERROR_CLASS } from "./field-styles";

export function Field({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
  disabled,
  maxLength,
  error,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
  error?: string;
}) {
  return (
    <div>
      <label className={LABEL_CLASS} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        data-field={name}
        type={type}
        value={value}
        required={required}
        aria-required={required}
        disabled={disabled}
        maxLength={maxLength}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={INPUT_CLASS}
      />
      {error && (
        <p id={`${id}-err`} className={ERROR_CLASS}>
          {error}
        </p>
      )}
    </div>
  );
}
