
import { useEffect, useState } from "react";

import StarIntro from "./scenes/Intro/StarIntro";
import StoryIntro from "./scenes/Story/StoryIntro";
import TreeTest from "./scenes/Forest/TreeTest";
import CharacterTest from "./scenes/Characters/CharacterTest";
import ChaseScene from "./scenes/Game/ChaseScene";
import BirthdayReveal from "./scenes/Birthday/BirthdayReveal";

function App() {
  const [currentScene, setCurrentScene] = useState("intro");

  useEffect(() => {
    const enterStory = () => {
      setCurrentScene("story");
    };

    const startAdventure = () => {
      setCurrentScene("game");
    };

    document.addEventListener("begin-journey", enterStory);
    window.addEventListener("start-adventure", startAdventure);

    return () => {
      document.removeEventListener("begin-journey", enterStory);
      window.removeEventListener("start-adventure", startAdventure);
    };
  }, []);

  const params = new URLSearchParams(window.location.search);

  let activeScene = null;

  if (params.has("chase-test")) {
    activeScene = <ChaseScene />;
  } else if (params.has("character-test")) {
    activeScene = <CharacterTest />;
  } else if (params.has("tree-test")) {
    activeScene = <TreeTest />;
  } else if (currentScene === "intro") {
    activeScene = <StarIntro />;
  } else if (currentScene === "story") {
    activeScene = <StoryIntro />;
  } else if (currentScene === "game") {
    activeScene = <ChaseScene />;
  }

  return (
    <>
      {activeScene}
      <BirthdayReveal />
    </>
  );
}

export default App;
