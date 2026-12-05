/**
 * Section shell and the small typographic parts that repeat down the page.
 *
 * 128px section padding desktop / 56 mobile, 80px gutter desktop / 24 mobile,
 * 1280 content width inside a 1440 frame.
 *
 * The mobile padding is what separates one section from the next. The page
 * alternates white / warm / cobalt bands already; at 64px they ran together into
 * one scroll, and the fix people reach for — a rule or a mark at every join —
 * is the decorative formula the audit stripped out. Space does it instead.
 *
 * Only as much space as a phone can spare, though: at 88px the bands read as
 * separate but a screen held almost nothing, which is its own kind of wrong.
 * 56px separates them and still lets the page move. See "Design rules" in the
 * README.
 */

type Tone = 'ground' | 'warm' | 'band';

const TONES: Record<Tone, string> = {
  ground: '',
  warm: 'bg-warm',
  band: 'on-band bg-band text-on-band-muted',
};

export function Section({
  id,
  className = '',
  tone = 'ground',
  children,
  ...rest
}: {
  id?: string;
  className?: string;
  tone?: Tone;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <section
      id={id}
      className={`relative overflow-hidden py-14 md:py-32 ${TONES[tone]} ${className}`}
      {...rest}
    >
      {children}
    </section>
  );
}

export function Container({
  className = '',
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`relative z-10 mx-auto w-full max-w-[1440px] px-6 md:px-20 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Renders a heading string, setting any word wrapped in *asterisks* as the
 * marigold-highlighted accent. Keeps the emphasis in content without putting markup there.
 *
 * `data-space-after` marks an accent followed by a space, so the Hindi
 * spacing fix in globals.css applies there and not before "?" or "।".
 */
export function Accented({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <em key={i} className="accent" data-space-after={/^\s/.test(parts[i + 1] ?? '') || undefined}>
            {part.slice(1, -1)}
          </em>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * Section header: an h2, and a lead paragraph set beside it on wide screens.
 *
 * No label above the heading. A tracked-out caps label over every section is
 * the most obvious template signature there is, and here each one only said
 * again, in smaller letters, what the heading below it already said.
 */
export function SectionHeader({
  heading,
  lead,
  className = '',
  as: Heading = 'h2',
}: {
  heading: string;
  lead?: string | null;
  className?: string;
  /** `h1` when the section is the whole page. */
  as?: 'h1' | 'h2';
}) {
  return (
    <div
      className={`grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-20 ${className}`}
      data-reveal
    >
      <Heading className="t-h2 m-0 max-w-[16ch] text-balance text-ink in-[.on-band]:text-on-band">
        <Accented text={heading} />
      </Heading>
      {lead && <p className="t-body m-0 max-w-[46ch] lg:pb-2">{lead}</p>}
    </div>
  );
}
