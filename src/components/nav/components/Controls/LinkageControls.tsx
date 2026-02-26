import type { FC } from 'react';
import type { LinkageConfig } from '@/state';
import { LINK_COUNTS } from '@/state';
import { SelectItem } from '@/components/ui/select';
import SelectField from './SelectField';
import SliderField from './SliderField';

export interface LinkageControlsProps {
  config: LinkageConfig;
  setConfig: (val: LinkageConfig) => void;
}

const LinkageControls: FC<LinkageControlsProps> = ({ config, setConfig }) => {
  return (
    <div className="space-y-6">
      <SelectField
        id="linkage-count"
        label="Link count"
        value={String(
          (LINK_COUNTS as readonly number[]).includes(config.count)
            ? config.count
            : 6
        )}
        onValueChange={(v) =>
          setConfig({ ...config, count: Number(v) as LinkageConfig['count'] })
        }
        placeholder="Select count"
        hint="Shapes that nest into a surface"
      >
        {LINK_COUNTS.map((n) => (
          <SelectItem key={n} value={String(n)}>
            <span className="flex items-center gap-2">
              {n === 3 && (
                <svg
                  viewBox="0 0 12 12"
                  className="size-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <path d="M6 1L11 10H1L6 1Z" strokeLinejoin="round" />
                </svg>
              )}
              {n === 4 && (
                <svg
                  viewBox="0 0 12 12"
                  className="size-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <rect
                    x="1"
                    y="1"
                    width="10"
                    height="10"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {n === 6 && (
                <svg
                  viewBox="0 0 12 12"
                  className="size-3.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.2"
                >
                  <path
                    d="M6 1l4 2.5v5L6 11l-4-2.5v-5L6 1z"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {n} {n === 3 ? 'triangle' : n === 4 ? 'square' : 'hexagon'}
            </span>
          </SelectItem>
        ))}
      </SelectField>
      <SliderField
        id="linkage-length"
        label="Link length"
        value={config.length}
        onValueChange={(v) => setConfig({ ...config, length: v })}
        min={10}
        max={200}
        step={1}
      />
      <SliderField
        id="linkage-diameter"
        label="Link diameter"
        value={config.diameter}
        onValueChange={(v) => setConfig({ ...config, diameter: v })}
        min={0.1}
        max={1.5}
        step={0.01}
      />
      <SliderField
        id="linkage-module-count"
        label="Module count"
        value={config.moduleCount}
        onValueChange={(v) => setConfig({ ...config, moduleCount: v })}
        min={1}
        max={30}
        step={1}
      />
      <SliderField
        id="linkage-angle"
        label="Angle (degrees)"
        value={config.angle}
        onValueChange={(v) => setConfig({ ...config, angle: v })}
        min={0}
        max={90}
        step={1}
      />
      <SliderField
        id="linkage-sheet-inner-radius"
        label="Sheet inner radius"
        value={config.sheetInnerRadius ?? 12}
        onValueChange={(v) => setConfig({ ...config, sheetInnerRadius: v })}
        min={1}
        max={100}
        step={1}
      />
    </div>
  );
};

export default LinkageControls;
