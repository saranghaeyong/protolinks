export interface IconOption {
  value: string;
  label: string;
}

export const ICON_OPTIONS: readonly IconOption[] = [
  { value: 'globe', label: 'Globe / Portfolio' },
  { value: 'github', label: 'GitHub' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'file-text', label: 'Resume / Document' },
  { value: 'code', label: 'Code / Software' },
  { value: 'terminal', label: 'Terminal / CLI' },
  { value: 'cpu', label: 'Machine Learning' },
  { value: 'award', label: 'Certificate' },
  { value: 'graduation-cap', label: 'Academic' },
  { value: 'book-open', label: 'Notes / Writing' },
  { value: 'layers', label: 'Creative Site' },
  { value: 'mail', label: 'Email' },
  { value: 'send', label: 'Contact / Direct' },
  { value: 'briefcase', label: 'Experience' },
  { value: 'database', label: 'Data / Backend' },
  { value: 'link', label: 'General Link' },
  { value: 'compass', label: 'Explore' },
  { value: 'sparkles', label: 'Showcase' },
  { value: 'shield', label: 'Security' },
  { value: 'folder', label: 'Archive / Folder' },
] as const;

export const ALLOWED_ICON_SET = new Set(ICON_OPTIONS.map((item) => item.value));
