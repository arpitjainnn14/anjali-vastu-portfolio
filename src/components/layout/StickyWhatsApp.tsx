'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useContent } from '@/components/locale/LocaleProvider';
import { whatsappHref } from '@/lib/whatsapp';
import { WhatsAppIcon } from '@/components/ui/Icons';

/**
 * A WhatsApp button pinned to the bottom of the screen, phones and
 * tablets only (hidden from 1024px up, where the page has room for its own).
 *
 * It never doubles up: while any element marked `data-hides-sticky` is on
 * screen — the hero, the service cards, the teaching button, the contact section, a service
 * page's at-a-glance card, each of which has its own WhatsApp button — it
 * steps out of the way.
 *
 * A full-width bar with its own ground. A round icon floated here before: it
 * covered the ends of lines, carried no words, and vanished on the cobalt
 * footer. A bar hides whole lines, never parts of one. The footer keeps room
 * for it (Footer.tsx).
 *
 * Starts hidden, so it never flashes over the hero before hydration.
 */
export function StickyWhatsApp() {
  const { c } = useContent();
  const { contactSection } = c;
  const [visible, setVisible] = useState(false);
  // This button lives in the layout, so it outlives page changes: look for the new page's own buttons on each one.
  const pathname = usePathname();

  useEffect(() => {
    const targets = document.querySelectorAll('[data-hides-sticky]');
    const onScreen = new Set<Element>();

    const update = () => setVisible(onScreen.size === 0 && window.scrollY > 200);

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      update();
    });
    targets.forEach((el) => observer.observe(el));

    window.addEventListener('scroll', update, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden={!visible}
      className={
        'fixed inset-x-0 bottom-0 z-30 border-t border-line-strong bg-ground px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] ' +
        'transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none lg:hidden ' +
        (visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0')
      }
    >
      <a
        href={whatsappHref(c)}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={visible ? undefined : -1}
        className="flex h-12 w-full items-center justify-center gap-2.5 bg-cobalt text-[16px] font-semibold text-card no-underline transition-colors duration-200 hover:bg-cobalt-deep"
      >
        <WhatsAppIcon size={20} />
        {contactSection.stickyLabel}
      </a>
    </div>
  );
}
