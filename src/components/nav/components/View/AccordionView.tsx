import type { FC } from 'react';
import type { AccordionConfig } from '@/state';
import Scene3D from './Scene3D';

export interface AccordionViewProps {
  config: AccordionConfig;
}

const AccordionView: FC<AccordionViewProps> = () => {
  return <Scene3D>{/* Accordion content to be implemented */}</Scene3D>;
};

export default AccordionView;
