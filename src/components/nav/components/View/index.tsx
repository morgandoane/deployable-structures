import type { FC } from 'react';
import type { State } from '@/state';
import LinkageView from './LinkageView';
import AccordionView from './AccordionView';

export interface ViewProps {
  state: State;
}

const View: FC<ViewProps> = ({ state }) => {
  return (
    <div className="bg-background h-full w-full">
      {state.config.type === 'accordion' ? (
        <AccordionView config={state.config} />
      ) : (
        <LinkageView config={state.config} />
      )}
    </div>
  );
};

export default View;
