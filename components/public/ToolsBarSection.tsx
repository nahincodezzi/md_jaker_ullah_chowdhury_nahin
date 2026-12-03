import type { ToolsBarItemRow } from '@/lib/db/types';
import { renderPresetIcon } from '@/lib/utils/icons';

interface ToolsBarSectionProps {
  label: string;
  items: ToolsBarItemRow[];
}

export function ToolsBarSection({ label, items }: ToolsBarSectionProps) {
  return (
    <div className="tools-bar">
      <div className="container tools-bar__inner">
        <span className="tools-bar__label">{label}</span>
        <div className="tools-bar__list">
          {items.map((tool) => (
            <span key={tool.id} className="tool-tag">
              {renderPresetIcon(tool.icon_key, 15)} {tool.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
