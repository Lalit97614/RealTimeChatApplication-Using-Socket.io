import { useCallback, useRef } from "react";

export default function useKeyboardSound() {
  const sounds = useRef([]);
  const playRandomKeyStrokeSound = useCallback(() => {
    if (!sounds.current.length) {
      sounds.current = [1, 2, 3, 4].map((number) => {
        const audio = new Audio("/sounds/keystroke" + number + ".mp3");
        audio.volume = 0.35;
        return audio;
      });
    }
    const audio = sounds.current[Math.floor(Math.random() * sounds.current.length)];
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, []);
  return { playRandomKeyStrokeSound };
}
