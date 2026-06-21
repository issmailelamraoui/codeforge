import { useState } from 'react';
import { Globe, Atom, FileCode, Coffee, Binary, FilePlus2, type LucideIcon } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { cn } from '@/lib/cn';
import { TEMPLATES } from '@/data/templates';
import { useEditorStore } from '@/store/editorStore';

const ICONS: Record<string, LucideIcon> = { Globe, Atom, FileCode, Coffee, Binary };

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
}

export function NewProjectModal({ open, onClose }: NewProjectModalProps) {
  const newProject = useEditorStore((s) => s.newProject);
  const [selected, setSelected] = useState<string>('web');
  const [name, setName] = useState('');

  const handleCreate = () => {
    newProject(selected === 'blank' ? null : selected, name || undefined);
    setName('');
    setSelected('web');
    onClose();
  };

  const options = [
    ...TEMPLATES,
    {
      key: 'blank',
      name: 'Blank',
      description: 'Start from an empty HTML file.',
      icon: 'FilePlus2' as const,
    },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New project"
      description="Pick a starter. This replaces your current workspace."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate}>
            Create project
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-content-secondary">
            Project name
          </label>
          <input
            value={name}
            autoFocus
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="My awesome project"
            className="focus-ring w-full rounded-lg border border-border bg-bg-inset px-3 py-2 text-sm text-content-primary placeholder:text-content-muted"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-content-secondary">Template</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {options.map((tpl) => {
              const Icon = ICONS[tpl.icon] ?? FilePlus2;
              const active = selected === tpl.key;
              return (
                <button
                  key={tpl.key}
                  type="button"
                  onClick={() => setSelected(tpl.key)}
                  className={cn(
                    'focus-ring group flex flex-col items-start gap-2 rounded-md border p-3 text-left transition-colors duration-150',
                    active
                      ? 'border-brand/60 bg-brand-subtle/30 ring-1 ring-brand/60'
                      : 'border-border bg-bg-surface hover:border-border-strong hover:bg-bg-hover',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-md',
                      active ? 'bg-brand text-white' : 'bg-bg-inset text-content-secondary',
                    )}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="text-sm font-medium text-content-primary">{tpl.name}</span>
                  <span className="text-2xs leading-snug text-content-muted">{tpl.description}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </Modal>
  );
}
