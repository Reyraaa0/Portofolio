/**
 * Crisp inline SVG logos for the icon-only Tech Stack showcase.
 * Zero external image dependencies; renders sharply at any DPI.
 */

const TECH_LOGOS = {
  git: {
    label: 'Git',
    color: '#F05032',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M21.62 11.11 12.89 2.38a1.3 1.3 0 0 0-1.84 0L9.24 4.19l2.3 2.3a1.54 1.54 0 0 1 1.95 1.97l2.22 2.22a1.54 1.54 0 1 1-.92.9l-2.07-2.07v5.45a1.54 1.54 0 1 1-1.27-.04V9.38a1.54 1.54 0 0 1-.84-2.02L8.33 5.08 2.38 11.03a1.3 1.3 0 0 0 0 1.84l8.73 8.73a1.3 1.3 0 0 0 1.84 0l8.67-8.67a1.3 1.3 0 0 0 0-1.82Z" fill="#F05032"/></svg>`,
  },
  figma: {
    label: 'Figma',
    color: '#A259FF',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M8.5 2h3.5v6.5H8.5a3.25 3.25 0 0 1 0-6.5Z" fill="#F24E1E"/><path d="M12 2h3.5a3.25 3.25 0 1 1 0 6.5H12V2Z" fill="#FF7262"/><path d="M12 8.5h3.5a3.25 3.25 0 1 1 0 6.5H12V8.5Z" fill="#1ABCFE"/><path d="M8.5 8.5H12V15H8.5a3.25 3.25 0 1 1 0-6.5Z" fill="#A259FF"/><path d="M8.5 15H12v3.25A3.25 3.25 0 1 1 8.5 15Z" fill="#0ACF83"/></svg>`,
  },
  html: {
    label: 'HTML',
    color: '#E34F26',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 3h16l-1.45 16.2L12 21l-6.55-1.8L4 3Z" fill="#E34F26"/><path d="M12 4.35v15.2l5.3-1.46L18.5 4.35H12Z" fill="#EF652A"/><path d="M12 10.2H8.8l-.22-2.4H12V5.5H6.3l.63 7.05H12v-2.35Zm0 6.08-.01.01-2.55-.69-.16-1.82H7.03l.31 3.55L12 18.63v-2.35Z" fill="#EBEBEB"/><path d="M12 10.2v2.35h2.9l-.27 3.04L12 16.28v2.35l4.66-1.3.63-7.13H12Zm0-4.7v2.3h5.47l.2-2.3H12Z" fill="#FFF"/></svg>`,
  },
  css: {
    label: 'CSS',
    color: '#1572B6',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 3h16l-1.45 16.2L12 21l-6.55-1.8L4 3Z" fill="#1572B6"/><path d="M12 4.35v15.2l5.3-1.46L18.5 4.35H12Z" fill="#33A9DC"/><path d="M12 10.1H7.6l.2 2.25H12v-2.25Zm0-4.6H7.2l.2 2.25H12V5.5Zm0 10.75-2.55-.68-.17-1.82H7.03l.32 3.55L12 18.6v-2.35Z" fill="#EBEBEB"/><path d="M12 10.1v2.25h2.7l-.26 2.95-2.44.67v2.35l4.66-1.29.75-8.45H12Zm0-4.6v2.25h5.5l.2-2.25H12Z" fill="#FFF"/></svg>`,
  },
  php: {
    label: 'PHP',
    color: '#777BB4',
    svg: `<svg viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="12" rx="10.5" ry="6.5" fill="#777BB4"/><path d="M6.4 14.4 7.3 9.7h2.1c1 0 1.6.55 1.4 1.55-.22 1.15-1 1.65-2 1.65H7.7l-.28 1.5H6.4Zm1.52-2.38h.78c.48 0 .82-.24.92-.72.08-.42-.14-.68-.62-.68h-.8l-.28 1.4Zm3.08 2.38.9-4.7h1.02l-.26 1.35h.9c.95 0 1.42.45 1.25 1.35l-.38 2h-1.02l.35-1.82c.08-.42-.08-.6-.52-.6h-.76l-.46 2.42H11Zm4.42 0 .9-4.7h2.1c1 0 1.6.55 1.4 1.55-.22 1.15-1 1.65-2 1.65h-1.1l-.28 1.5h-1.02Zm1.52-2.38h.78c.48 0 .82-.24.92-.72.08-.42-.14-.68-.62-.68h-.8l-.28 1.4Z" fill="#FFF"/></svg>`,
  },
  js: {
    label: 'JavaScript',
    color: '#F7DF1E',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2.5" fill="#F7DF1E"/><path d="M13.5 16.6c.35.6.82 1.04 1.65 1.04.7 0 1.15-.35 1.15-.84 0-.58-.46-.79-1.24-1.13l-.42-.18c-1.22-.52-2.04-1.18-2.04-2.56 0-1.28.97-2.25 2.5-2.25 1.08 0 1.86.38 2.42 1.37l-1.32.85c-.29-.52-.6-.73-1.1-.73-.5 0-.82.32-.82.73 0 .51.32.72 1.05 1.04l.42.18c1.44.62 2.26 1.25 2.26 2.67 0 1.53-1.2 2.37-2.82 2.37-1.58 0-2.6-.75-3.1-1.74l1.41-.82Zm-4.95.14c.27.48.52.89 1.12.89.57 0 .93-.22.93-1.09v-5.75h1.74v5.78c0 1.75-1.03 2.55-2.53 2.55-1.36 0-2.14-.7-2.55-1.55l1.29-.83Z" fill="#111827"/></svg>`,
  },
  supabase: {
    label: 'Supabase',
    color: '#3ECF8E',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M13.4 21.1c-.46.58-1.39.26-1.4-.48l-.16-10.3h7.36c1.33 0 2.08 1.54 1.24 2.58L13.4 21.1Z" fill="#3ECF8E"/><path d="M10.6 2.9c.46-.58 1.39-.26 1.4.48l.16 10.3H4.8c-1.33 0-2.08-1.54-1.24-2.58L10.6 2.9Z" fill="#249361"/></svg>`,
  },
  mysql: {
    label: 'MySQL',
    color: '#00758F',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M19.8 16.8c-1.1-.5-2.2-.6-3.1-.4-.3-.6-.9-1.5-2.1-2.5-1.7-1.4-2.6-3.1-2.8-5.1-.1-1.3-.9-2.8-2.6-3.7-1.2-.7-2.9-.8-4-.1-.4.3-.6.8-.4 1.2.2.4.7.5 1.1.3.7-.4 1.6-.3 2.3.1 1 .6 1.5 1.5 1.6 2.3.2 2.4 1.3 4.5 3.3 6.1 1 .8 1.4 1.5 1.6 1.9-.6.4-1 .9-1.2 1.4-.2.4 0 .9.4 1.1.4.2.9 0 1.1-.4.2-.4.7-.8 1.4-.9.9-.1 1.9.1 2.7.5.4.2.9 0 1.1-.4.2-.4 0-.9-.4-1.1Z" fill="#00758F"/><circle cx="8" cy="7.5" r="0.9" fill="#F29111"/><path d="M3.5 18.8h17" stroke="#F29111" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  },
  ts: {
    label: 'TypeScript',
    color: '#3178C6',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2.5" fill="#3178C6"/><path d="M11.6 12.2H9.3v6.3H7.6v-6.3H5.3v-1.4h6.3v1.4Zm2.2 4.5c.35.34.86.56 1.46.56.6 0 .96-.24.96-.62 0-.42-.34-.6-1.1-.88-1.08-.39-1.78-.89-1.78-1.95 0-1.12.92-1.9 2.3-1.9.82 0 1.48.21 1.95.58l-.52 1.26c-.4-.28-.88-.45-1.41-.45-.54 0-.86.23-.86.56 0 .4.34.57 1.14.86 1.12.41 1.76.94 1.76 1.97 0 1.16-.92 1.98-2.46 1.98-.88 0-1.69-.26-2.16-.68l.72-1.39Z" fill="#FFF"/></svg>`,
  },
  node: {
    label: 'Node.js',
    color: '#5FA04E',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7L12 2.2Z" stroke="#5FA04E" stroke-width="2" fill="rgba(95,160,78,0.14)"/><text x="12" y="14.5" text-anchor="middle" fill="#84cc16" font-family="monospace" font-size="7" font-weight="bold">JS</text></svg>`,
  },
  docker: {
    label: 'Docker',
    color: '#2496ED',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M13 6h2.5v2.2H13V6Zm-3 0h2.5v2.2H10V6Zm-3 0h2.5v2.2H7V6Zm0 2.7h2.5V11H7V8.7Zm3 0h2.5V11H10V8.7Zm3 0h2.5V11H13V8.7Zm3 0h2.5V11H16V8.7ZM4 12.2h13.5c1.1 0 1.8-.4 2.3-1.1.6.4 1.1.3 1.4.2-.2 1-.9 1.7-1.7 2-1.1 3.1-4.1 4.7-7.9 4.7C6.6 18 4 15.6 4 12.2Z" fill="#2496ED"/></svg>`,
  },
  linux: {
    label: 'Linux',
    color: '#FCC624',
    svg: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3c-2.5 0-4 2-4 5.2 0 1.7-.7 3.1-1.6 4.4-.8 1.2-.9 2.7-.2 3.8.6 1 1.7 1.6 2.9 1.6h5.8c1.2 0 2.3-.6 2.9-1.6.7-1.1.6-2.6-.2-3.8-.9-1.3-1.6-2.7-1.6-4.4C16 5 14.5 3 12 3Z" fill="#1e293b" stroke="#FCC624" stroke-width="1.6"/><circle cx="10.4" cy="7.5" r="0.8" fill="#FFF"/><circle cx="13.6" cy="7.5" r="0.8" fill="#FFF"/><path d="M10.5 9.6c1 .7 2 .7 3 0" stroke="#FCC624" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  },
  postgresql: {
    label: 'PostgreSQL',
    color: '#336791',
    svg: `<svg viewBox="0 0 24 24" fill="none"><ellipse cx="12" cy="7" rx="7.5" ry="3.2" fill="#336791"/><path d="M4.5 7v10c0 1.77 3.36 3.2 7.5 3.2s7.5-1.43 7.5-3.2V7" stroke="#60a5fa" stroke-width="1.6"/><path d="M4.5 12c0 1.77 3.36 3.2 7.5 3.2s7.5-1.43 7.5-3.2" stroke="#60a5fa" stroke-width="1.4"/></svg>`,
  },
};

const ALIASES = {
  javascript: 'js',
  'javascript / typescript': 'js',
  typescript: 'ts',
  html5: 'html',
  css3: 'css',
  'node.js': 'node',
  nodejs: 'node',
  postgres: 'postgresql',
  postgresql: 'postgresql',
  'supabase & postgresql': 'supabase',
};

export function resolveTechLogo(name) {
  const raw = String(name || '').trim();
  const key = raw.toLowerCase();
  const mapped = ALIASES[key] || key;
  if (TECH_LOGOS[mapped]) {
    return { ...TECH_LOGOS[mapped], name: raw || TECH_LOGOS[mapped].label };
  }
  return {
    name: raw || 'Tech',
    color: '#38bdf8',
    svg: `<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="2" stroke="#38bdf8" stroke-width="1.8"/><path d="m8 10-2.5 2L8 14m8-4 2.5 2L16 14m-5 1.5 2-7" stroke="#2dd4bf" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
}
