import { useEffect, useState } from 'react';
import './App.css';
import { defaultState, type State } from './state';
import Controls from './components/nav/components/Controls';
import View from './components/nav/components/View';

const STORAGE_KEY = 'deployable-structures-state';
const DEBOUNCE_MS = 300;

function loadState(): State {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultState;
    const parsed = JSON.parse(stored) as State;
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

function App() {
  const [state, setState] = useState(loadState);

  useEffect(() => {
    const id = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }, DEBOUNCE_MS);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <div className="h-screen w-screen overflow-hidden flex items-stretch">
      <Controls state={state} setState={setState} />
      <View state={state} />
    </div>
  );
}

export default App;
