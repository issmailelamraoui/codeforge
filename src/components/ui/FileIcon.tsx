import { FileCode2, FileJson, FileText, FileType, Hash, Globe } from 'lucide-react';
import { detectLanguage, getLanguageMeta } from '@/constants/languages';
import type { LanguageId } from '@/types';

const ICON_FOR: Partial<Record<LanguageId, typeof FileCode2>> = {
  json: FileJson,
  markdown: FileText,
  plaintext: FileText,
  html: Globe,
  python: Hash,
  css: FileType,
};

/** A language-colored glyph for a given filename. */
export function FileIcon({ filename, size = 15 }: { filename: string; size?: number }) {
  const lang = detectLanguage(filename);
  const meta = getLanguageMeta(filename);
  const Icon = ICON_FOR[lang] ?? FileCode2;
  return <Icon size={size} style={{ color: meta.color }} className="shrink-0" />;
}
