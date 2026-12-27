import type { ReactElement, SVGProps } from 'react';

type LogoProps = SVGProps<SVGSVGElement>;

export function SarangSysLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="1.5" y="1.5" width="29" height="29" rx="7" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 11.5L14.5 16L9 20.5" stroke="var(--accent)" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16.5 20.5H23" stroke="var(--accent-cyan)" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function LinuxLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M12 2.2c-2.1 0-3.4 1.5-3.4 3.6 0 1 .2 1.8.2 2.4 0 .7-.8 1.6-1.5 2.7-.8 1.2-1.4 2.7-1.4 4.1 0 .9.2 1.7.5 2.3-.7.2-1.5.5-1.9 1-.4.5-.2 1.2.4 1.5.8.4 2 .4 3.1.2.7-.1 1.4-.4 1.9-.7.6.2 1.4.4 2.1.4s1.5-.1 2.1-.4c.5.3 1.2.6 1.9.7 1.1.2 2.3.2 3.1-.2.6-.3.8-1 .4-1.5-.4-.5-1.2-.8-1.9-1 .3-.6.5-1.4.5-2.3 0-1.4-.6-2.9-1.4-4.1-.7-1.1-1.5-2-1.5-2.7 0-.6.2-1.4.2-2.4 0-2.1-1.3-3.6-3.4-3.6zm-1.1 4c.4 0 .7.4.7.9s-.3.9-.7.9-.7-.4-.7-.9.3-.9.7-.9zm2.2 0c.4 0 .7.4.7.9s-.3.9-.7.9-.7-.4-.7-.9.3-.9.7-.9zM12 8.7c1.1 0 2 .5 2 1s-.9.9-2 .9-2-.4-2-.9.9-1 2-.9zm0 3.2c1.8 0 3.3 1.8 3.3 3.9 0 1.9-1.4 3.2-3.3 3.2s-3.3-1.3-3.3-3.2c0-2.1 1.5-3.9 3.3-3.9z" />
    </svg>
  );
}

export function GitHubLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function VercelLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M12 2.5L23 21.5H1L12 2.5Z" />
    </svg>
  );
}

export function GoogleAiLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M12 1.5c.3 5.4 5.1 10.2 10.5 10.5-5.4.3-10.2 5.1-10.5 10.5C11.7 17.1 6.9 12.3 1.5 12 6.9 11.7 11.7 6.9 12 1.5Z" />
    </svg>
  );
}

export function JavaScriptLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="3.5" fill="currentColor" />
      <text x="16.5" y="18.2" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="9.8" fontWeight="700" fill="var(--bg-terminal)">
        JS
      </text>
    </svg>
  );
}

export function TypeScriptLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="3.5" fill="currentColor" />
      <text x="16.8" y="18.2" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="9.8" fontWeight="700" fill="var(--bg-terminal)">
        TS
      </text>
    </svg>
  );
}

export function ReactLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="10" ry="3.9" />
      <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="3.9" transform="rotate(120 12 12)" />
    </svg>
  );
}

export function NodeJsLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <path d="M12 1.8L20.8 6.9V17.1L12 22.2L3.2 17.1V6.9L12 1.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <text x="12" y="15.2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7.5" fontWeight="700" fill="currentColor">
        JS
      </text>
    </svg>
  );
}

export function PythonLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M11.9 2.2c-4.5 0-4.2 1.9-4.2 1.9v2h4.3v.6H6s-2.9-.3-2.9 4.2 2.5 4.3 2.5 4.3h1.5v-2.1s-.1-2.5 2.5-2.5h4.2s2.4 0 2.4-2.3V4.5s.4-2.3-4.3-2.3zm-2.3 1.4a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z" />
      <path d="M12.1 21.8c4.5 0 4.2-1.9 4.2-1.9v-2H12v-.6h6s2.9.3 2.9-4.2-2.5-4.3-2.5-4.3h-1.5v2.1s.1 2.5-2.5 2.5h-4.2s-2.4 0-2.4 2.3v3.8s-.4 2.3 4.3 2.3zm2.3-1.4a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z" opacity="0.82" />
    </svg>
  );
}

export function RustLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="8.2" stroke="currentColor" strokeWidth="1.9" strokeDasharray="3.2 2" />
      <circle cx="12" cy="12" r="5.6" stroke="currentColor" strokeWidth="1.4" />
      <text x="12" y="15.1" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="currentColor">
        R
      </text>
    </svg>
  );
}

export function DockerLogo({ className = 'h-5 w-5', ...props }: LogoProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <rect x="4" y="10.2" width="2.6" height="2.4" rx="0.3" />
      <rect x="7.1" y="10.2" width="2.6" height="2.4" rx="0.3" />
      <rect x="10.2" y="10.2" width="2.6" height="2.4" rx="0.3" />
      <rect x="13.3" y="10.2" width="2.6" height="2.4" rx="0.3" />
      <rect x="7.1" y="7.3" width="2.6" height="2.4" rx="0.3" />
      <rect x="10.2" y="7.3" width="2.6" height="2.4" rx="0.3" />
      <rect x="13.3" y="7.3" width="2.6" height="2.4" rx="0.3" />
      <rect x="10.2" y="4.4" width="2.6" height="2.4" rx="0.3" />
      <path d="M22.2 12.6c-.6-.4-1.7-.5-2.6-.3-.2-.9-.7-1.6-1.5-2.2l-.3-.2-.2.3c-.4.7-.5 1.9-.1 2.7-.4.2-1 .5-1.9.5H2.1l-.1.4c-.2 1.7.1 3.6 1.2 5 1 1.2 2.7 2 5 2 4.6 0 8.1-2.1 9.8-5.9.8 0 2.4 0 3.3-1.5l.2-.4-.3-.4z" />
    </svg>
  );
}

export interface TechItem {
  id: string;
  name: string;
  category: string;
  colorClass: string;
  Logo: (props: LogoProps) => ReactElement;
}

export const TECH_STACK_ITEMS: TechItem[] = [
  { id: 'linux', name: 'Linux', category: 'Operating System', colorClass: 'group-hover:text-[#A66E00] dark:group-hover:text-[#FCC624]', Logo: LinuxLogo },
  { id: 'github', name: 'GitHub', category: 'Version Control', colorClass: 'group-hover:text-[var(--text-primary)]', Logo: GitHubLogo },
  { id: 'vercel', name: 'Vercel', category: 'Cloud Hosting', colorClass: 'group-hover:text-[var(--text-primary)]', Logo: VercelLogo },
  { id: 'google-ai', name: 'Google AI', category: 'AI & ML Platform', colorClass: 'group-hover:text-[#1A73E8] dark:group-hover:text-[#60A5FA]', Logo: GoogleAiLogo },
  { id: 'javascript', name: 'JavaScript', category: 'Language', colorClass: 'group-hover:text-[#9A7B00] dark:group-hover:text-[#F7DF1E]', Logo: JavaScriptLogo },
  { id: 'typescript', name: 'TypeScript', category: 'Typed Language', colorClass: 'group-hover:text-[#2563EB] dark:group-hover:text-[#5B9EFF]', Logo: TypeScriptLogo },
  { id: 'react', name: 'React', category: 'UI Library', colorClass: 'group-hover:text-[#087EA4] dark:group-hover:text-[#61DAFB]', Logo: ReactLogo },
  { id: 'nodejs', name: 'Node.js', category: 'Runtime', colorClass: 'group-hover:text-[#336B31] dark:group-hover:text-[#68A063]', Logo: NodeJsLogo },
  { id: 'python', name: 'Python', category: 'ML & Scripting', colorClass: 'group-hover:text-[#2D608C] dark:group-hover:text-[#5BA0D4]', Logo: PythonLogo },
  { id: 'rust', name: 'Rust', category: 'Systems Language', colorClass: 'group-hover:text-[#C43E00] dark:group-hover:text-[#F77B45]', Logo: RustLogo },
  { id: 'docker', name: 'Docker', category: 'Containers', colorClass: 'group-hover:text-[#0B6BC8] dark:group-hover:text-[#38A8FF]', Logo: DockerLogo },
];
