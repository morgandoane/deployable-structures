import type { FC } from 'react';
import type { AccordionConfig } from '@/state';

export interface AccordionControlsProps {
  config: AccordionConfig;
  setConfig: (val: AccordionConfig) => void;
}

const AccordionControls: FC<AccordionControlsProps> = () => {
  return <div></div>;
};

export default AccordionControls;
