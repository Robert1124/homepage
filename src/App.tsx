import { lazy, Suspense, useEffect } from "react";
import "./App.css";

const CharacterModel = lazy(() => import("./components/Character"));
const MainContainer = lazy(() => import("./components/MainContainer"));

const App = () => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      import("./components/utils/initialFX").then((module) => {
        module.initialFX();
      });
    }, 60);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main className="main-body">
      <Suspense>
        <MainContainer>
          <Suspense>
            <CharacterModel />
          </Suspense>
        </MainContainer>
      </Suspense>
    </main>
  );
};

export default App;
