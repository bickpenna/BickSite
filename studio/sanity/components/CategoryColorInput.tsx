import { useId } from 'react';
import { set, unset } from 'sanity';
import type { StringInputProps } from 'sanity';

export function CategoryColorInput({ value, onChange, readOnly, elementProps }: StringInputProps) {
  const id = useId();
  const colors = [
    { label: 'Nero', value: '#111827' },
    { label: 'Blu', value: '#1d4ed8' },
    { label: 'Rosso', value: '#dc2626' },
    { label: 'Verde', value: '#15803d' },
  ];
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <label htmlFor={id}>Colore personalizzato</label>
        <input
          id={id}
          type="color"
          aria-label="Scegli il colore"
          disabled={readOnly}
          value={/^#[\da-f]{6}$/i.test(value ?? '') ? value : '#111827'}
          onChange={(event) => onChange(set(event.currentTarget.value))}
        />
        <input
          {...elementProps}
          type="text"
          aria-label="Codice del colore"
          readOnly={readOnly}
          value={value ?? ''}
          placeholder="#111827"
          onChange={(event) =>
            onChange(event.currentTarget.value ? set(event.currentTarget.value) : unset())
          }
          style={{ width: 110, padding: 8 }}
        />
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {colors.map((color) => (
          <button
            key={color.value}
            type="button"
            disabled={readOnly}
            aria-pressed={value === color.value}
            onClick={() => onChange(set(color.value))}
            style={{
              padding: '8px 12px',
              border: '1px solid currentColor',
              borderRadius: 6,
              background: 'transparent',
              color: 'inherit',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                display: 'inline-block',
                width: 12,
                height: 12,
                marginRight: 6,
                borderRadius: '50%',
                background: color.value,
              }}
            />
            {color.label}
          </button>
        ))}
      </div>
    </div>
  );
}
