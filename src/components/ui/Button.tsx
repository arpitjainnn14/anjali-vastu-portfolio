import { SmartLink } from '@/components/ui/SmartLink';

/**
 * Button.
 *
 * A square-cornered block, 54px tall on mobile and 56 on desktop, like the
 * rules and frames of the sky chart. The primary is cobalt with white text
 * (8.6:1); there is one primary per section. The secondary is an ink frame.
 *
 *   hover   deeper cobalt, and the icon or arrow inside nudges forward
 *   active  pressed 1px down
 *   focus   2px cobalt outline at 3px offset, never transitioned
 *   pointer leans a little toward a mouse pointer (`data-magnetic`, Motion.tsx)
 *
 * Renders a real <a> when it navigates and a real <button> when it acts.
 */

const METRICS =
  'group inline-flex items-center justify-center gap-2.5 rounded-control ' +
  'h-[54px] px-7 text-[16px] md:h-14 md:px-8 ' +
  'font-semibold tracking-[.005em] no-underline ' +
  'transition-[background-color,border-color,color,transform] duration-[220ms] ease-out ' +
  'active:translate-y-px';

const VARIANTS = {
  primary:
    'bg-cobalt text-card hover:bg-cobalt-deep ' +
    'disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-cobalt',
  secondary:
    'border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-ground ' +
    'disabled:cursor-not-allowed disabled:opacity-50',
} as const;

type Variant = keyof typeof VARIANTS;

function classes(variant: Variant, block: boolean, className?: string) {
  return [METRICS, VARIANTS[variant], block ? 'flex w-full' : '', className ?? '']
    .filter(Boolean)
    .join(' ');
}

type Shared = {
  variant?: Variant;
  /** Full width. The form submit, the service aside, the mobile drawer. */
  block?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({
  href,
  variant = 'primary',
  block = false,
  className,
  children,
  ...rest
}: Shared & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  return (
    <SmartLink href={href} className={classes(variant, block, className)} data-magnetic {...rest}>
      {children}
    </SmartLink>
  );
}

export function Button({
  variant = 'primary',
  block = false,
  className,
  children,
  type = 'button',
  ...rest
}: Shared & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes(variant, block, className)} data-magnetic {...rest}>
      {children}
    </button>
  );
}
