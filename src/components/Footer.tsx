import { ArrowUpRight, Settings2 } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { isMailtoUrl, isSafeHref } from '../lib/validation';
import type { Category, LinkRecord } from '../types/database';
import { SarangSysLogo } from './TechLogos';

interface FooterProps {
  categories?: Category[];
  links?: LinkRecord[];
  onNavigateAdmin?: () => void;
}

export function Footer({ categories = [], links = [], onNavigateAdmin }: FooterProps) {
  const socialCategoryIds = new Set(
    categories
      .filter((c) => c.slug.includes('social') || c.slug.includes('contact'))
      .map((c) => c.id),
  );

  const quickSocialLinks = links.filter((link) => {
    if (!isSafeHref(link.url)) return false;
    const lowerUrl = link.url.toLowerCase();
    return (
      socialCategoryIds.has(link.category_id) ||
      lowerUrl.includes('github.com/') ||
      lowerUrl.includes('linkedin.com/')
    );
  });

  const year = new Date().getFullYear();

  return (
    <footer className="flex flex-col gap-4 border-t border-[var(--border-subtle)] bg-[var(--bg-panel-subtle)] px-4 py-5 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-8">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono">
        <SarangSysLogo className="h-4 w-4 text-[var(--text-primary)]" />
        <span className="font-semibold text-[var(--text-primary)]">{PROFILE.brand}</span>
        <span aria-hidden="true" className="text-[var(--text-muted)]">
          ·
        </span>
        <span>
          © {year} {PROFILE.name}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {quickSocialLinks.length > 0 && (
          <nav aria-label="Quick social links" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {quickSocialLinks.slice(0, 4).map((link) => {
              const mailto = isMailtoUrl(link.url);
              return (
                <a
                  key={`footer-${link.id}`}
                  href={link.url}
                  target={mailto ? undefined : '_blank'}
                  rel={mailto ? undefined : 'noopener noreferrer'}
                  className="inline-flex items-center gap-0.5 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] whitespace-nowrap"
                >
                  {link.title}
                  {!mailto && <ArrowUpRight className="h-3 w-3" aria-hidden="true" />}
                </a>
              );
            })}
          </nav>
        )}

        {onNavigateAdmin && (
          <a
            href="/admin"
            onClick={(event) => {
              event.preventDefault();
              onNavigateAdmin();
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-terminal)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-cyan)] hover:text-[var(--accent-cyan)] whitespace-nowrap"
          >
            <Settings2 className="h-3 w-3" aria-hidden="true" />
            Manage Links
          </a>
        )}
      </div>
    </footer>
  );
}
