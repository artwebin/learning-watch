import { Game } from './components/Game';
import { StartScreen } from './components/StartScreen';
import { useProfiles } from './hooks/useProfiles';

const App = () => {
  const { store, active, saveFailed, updateProgress, setReadAloud, setMuted, setRoutine, replaceStore, create, select, remove } = useProfiles();

  return (
    <>
      {saveFailed && (
        <div className="save-warning" role="alert">
          ⚠️ Brskalnik ne dovoli shranjevanja, zato se napredek ne bo ohranil.
        </div>
      )}
      {active ? (
        <Game
          key={active.id}
          profile={active}
          updateProgress={updateProgress}
          onReadAloudChange={setReadAloud}
          muted={store.muted}
          onMutedChange={setMuted}
          onSwitchPlayer={() => select(null)}
        />
      ) : (
        <StartScreen store={store} onSelect={select} onCreate={create} onRemove={remove} onImport={replaceStore} onRoutineChange={setRoutine} />
      )}
    </>
  );
};

export default App;
