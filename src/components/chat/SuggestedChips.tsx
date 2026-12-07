type Props = { chips: string[]; disabled?: boolean; onPick: (text: string) => void };

export function SuggestedChips({ chips, disabled, onPick }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((c) => (
        <button
          key={c}
          type="button"
          disabled={disabled}
          onClick={() => onPick(c)}
          className="min-h-11 rounded-full border border-primary/30 bg-background px-4 py-2 text-base font-medium text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
        >
          {c}
        </button>
      ))}
    </div>
  );
}
