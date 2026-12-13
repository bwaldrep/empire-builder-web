import { paletteFor, SHAPE_GLYPH } from '../palette';

interface Props {
  name: string;
  color: string;
  seat: number;
  kind?: 'human' | 'ai';
  small?: boolean;
}

/** Colour swatch + shape glyph (secondary, non-colour cue) + name. */
export function PlayerChip({ name, color, seat, kind, small }: Props) {
  const pal = paletteFor(color, seat);
  return (
    <span className={`chip${small ? ' chip-small' : ''}`}>
      <span className="chip-mark" style={{ color: pal.color }} aria-hidden>
        {SHAPE_GLYPH[pal.shape]}
      </span>
      <span className="chip-name">{name}</span>
      {kind === 'ai' && <span className="chip-ai">AI</span>}
    </span>
  );
}
