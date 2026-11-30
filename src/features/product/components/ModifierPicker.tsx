import { RadioGroup, RadioPill } from '@/components/ui/radio-group';
import type { ModifierGroup } from '@/domain/types';
import { rp } from '@/lib/format';

export function ModifierPicker({ group, value, onChange }: { group: ModifierGroup; value: string; onChange: (optionId: string) => void }) {
  const labelId = `mod-${group.id}`;
  return (
    <fieldset>
      <legend id={labelId} className="mb-2.5 text-sm font-semibold">
        {group.label}
      </legend>
      <RadioGroup aria-labelledby={labelId} value={value} onValueChange={onChange} className="flex flex-wrap gap-2">
        {group.options.map((o) => (
          <RadioPill key={o.id} value={o.id} className="min-w-[88px]">
            {o.label}
            {o.priceDelta > 0 && <span className="text-[11px] opacity-70">+{rp(o.priceDelta).replace('Rp ', '')}</span>}
          </RadioPill>
        ))}
      </RadioGroup>
    </fieldset>
  );
}
