// Quiet jazz while you browse. Browsers only allow sound after a click or key press, so it starts
// on the first one, fades in, and carries on from the same spot on the next page.
import { store } from '../kit/kit';

const VOLUME = 0.16;
const KEY = 'vellum:music';
const POS = 'vellum:music-pos';

export function mountMusic(button: HTMLButtonElement, src: string): void {
  let on = store.get<boolean>(KEY, true);
  let audio: HTMLAudioElement | null = null;
  let fade = 0;

  const paint = () => {
    button.setAttribute('aria-pressed', String(on));
    button.title = on ? 'Turn the music off' : 'Turn the music on';
    button.classList.toggle('playing', on && !!audio && !audio.paused);
  };
  const fadeTo = (target: number, then?: () => void) => {
    clearInterval(fade);
    fade = window.setInterval(() => {
      if (!audio) return clearInterval(fade);
      const step = target > audio.volume ? 0.008 : -0.02;
      const next = audio.volume + step;
      const done = step > 0 ? next >= target : next <= target;
      audio.volume = done ? target : next;
      if (done) { clearInterval(fade); then?.(); }
    }, 60);
  };
  const play = async () => {
    if (!audio) {
      audio = new Audio(src);
      audio.loop = true;
      audio.volume = 0;
      audio.currentTime = Number(sessionStorage.getItem(POS)) || 0;
      audio.addEventListener('play', paint);
      audio.addEventListener('pause', paint);
    }
    try { await audio.play(); } catch { return false; }
    if (!on) { audio.pause(); return true; }
    fadeTo(VOLUME);
    return true;
  };
  const gestures = ['pointerdown', 'keydown'] as const;
  const first = (e: Event) => {
    if (button.contains(e.target as Node)) return; // the button decides for itself
    gestures.forEach((g) => removeEventListener(g, first));
    if (on) void play();
  };

  button.addEventListener('click', () => {
    gestures.forEach((g) => removeEventListener(g, first));
    // on but silent (nothing clicked yet): the first press starts it instead of switching it off
    on = !(on && audio && !audio.paused);
    store.set(KEY, on);
    if (on) void play();
    else fadeTo(0, () => audio?.pause());
    paint();
  });
  addEventListener('pagehide', () => {
    if (audio) sessionStorage.setItem(POS, String(audio.currentTime));
    audio?.pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (!audio || !on) return;
    if (document.hidden) audio.pause();
    else void play();
  });

  paint();
  gestures.forEach((g) => addEventListener(g, first));
  // coming from another page of the library: carry on, if the browser allows it
  if (on && sessionStorage.getItem(POS)) void play();
}
