import { type ReactNode, useEffect, useState } from 'react';

interface Props {
  onConfirm: () => void;
  children: ReactNode;
  confirmLabel?: ReactNode;
  className?: string;
  disabled?: boolean;
}

/** Two-tap button: first tap arms it ("Tap again to confirm"), second tap fires. */
export function ConfirmButton({ onConfirm, children, confirmLabel, className = 'btn', disabled }: Props) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      className={`${className}${armed ? ' armed' : ''}`}
      disabled={disabled}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else setArmed(true);
      }}
    >
      {armed ? (confirmLabel ?? 'Tap again to confirm') : children}
    </button>
  );
}
