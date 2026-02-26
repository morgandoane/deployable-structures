import type { FC } from 'react';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

export interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
}

const SliderField: FC<SliderFieldProps> = ({
  id,
  label,
  value,
  onValueChange,
  min,
  max,
  step = 1,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <span className="text-xs text-muted-foreground tabular-nums">
          {value}
        </span>
      </div>
      <Slider
        id={id}
        value={[value]}
        onValueChange={([v]) => onValueChange(v)}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
};

export default SliderField;
