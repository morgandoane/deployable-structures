import type { FC } from 'react';
import type { State } from '@/state';
import LinkageControls from './LinkageControls';
import AccordionControls from './AccordionControls';

export interface ControlsProps {
  state: State;
  setState: (val: State) => void;
}

const Controls: FC<ControlsProps> = ({ state, setState }) => {
  return (
    <div className="bg-accent/70 min-w-72 p-6">
      {state.config.type === 'accordion' ? (
        <AccordionControls
          config={state.config}
          setConfig={(config) => {
            setState({ ...state, config });
          }}
        />
      ) : (
        <LinkageControls
          config={state.config}
          setConfig={(config) => {
            setState({ ...state, config });
          }}
        />
      )}
    </div>
  );
};

export default Controls;
