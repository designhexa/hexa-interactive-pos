import * as React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cn } from '@/lib/utils';

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('grid gap-2', className)} {...props} />;
}

/** Pill-shaped radio (Small / Medium / Large style from the brand references). */
function RadioPill({ className, children, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-pill"
      className={cn(
        'inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-espresso/60 px-4 text-sm font-medium text-espresso outline-none transition',
        'hover:bg-latte-soft focus-visible:ring-[3px] focus-visible:ring-ring/40',
        'data-[state=checked]:border-espresso data-[state=checked]:bg-espresso data-[state=checked]:text-cream',
        className,
      )}
      {...props}
    >
      {children}
    </RadioGroupPrimitive.Item>
  );
}

/** Card-shaped radio for payment methods etc. */
function RadioCard({ className, children, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        'group flex w-full items-center gap-3 rounded-2xl border border-border bg-white p-4 text-left outline-none transition',
        'hover:border-latte focus-visible:ring-[3px] focus-visible:ring-ring/40',
        'data-[state=checked]:border-espresso data-[state=checked]:shadow-[var(--shadow-soft)]',
        className,
      )}
      {...props}
    >
      {children}
      <span className="ml-auto grid size-5 shrink-0 place-items-center rounded-full border-2 border-espresso/40 group-data-[state=checked]:border-espresso">
        <span className="size-2.5 scale-0 rounded-full bg-espresso transition group-data-[state=checked]:scale-100" />
      </span>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioPill, RadioCard };
