import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold [&>svg]:size-3',
  {
    variants: {
      variant: {
        default: 'bg-espresso text-cream',
        caramel: 'bg-[#f4e3bb] text-[#846025]',
        outline: 'border border-border text-muted-foreground',
        simulated: 'border border-dashed border-caramel-deep/60 bg-caramel/10 text-caramel-deep',
        success: 'bg-[#e3efdc] text-[#3f6b2e]',
        muted: 'bg-latte-soft text-muted-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

function Badge({ className, variant, ...props }: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
