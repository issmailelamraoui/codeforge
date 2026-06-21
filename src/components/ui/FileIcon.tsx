import { FileCode2, FileJson, FileText, FileType, Hash, Globe } from 'lucide-react';
import { detectLanguage } from '@/constants/languages';
import type { LanguageId } from '@/types';

const ICON_FOR: Partial<Record<LanguageId, typeof FileCode2>> = {
  json: FileJson,
  markdown: FileText,
  plaintext: FileText,
  html: Globe,
  python: Hash,
  css: FileType,
};

/**
 * A monochrome glyph for a filename. The icon *shape* encodes the language
 * while the color inherits the surrounding text tier (`currentColor`), keeping
 * the tree high-density and free of decorative color.
 */
export function FileIcon({ filename, size = 15 }: { filename: string; size?: number }) {
  const Icon = ICON_FOR[detectLanguage(filename)] ?? FileCode2;
  return <Icon size={size} className="shrink-0 opacity-90" />;
}
