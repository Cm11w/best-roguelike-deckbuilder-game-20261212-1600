// Keyboard: 1-5 select/play a hand card, Enter ends the turn, Esc cancels
// targeting. Mouse is handled by click delegation in main.js.
export function bindKeyboard(handler) {
  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '9') handler('card-key', Number(event.key) - 1);
    else if (event.key === 'Enter') handler('end-turn-key');
    else if (event.key === 'Escape') handler('cancel');
  });
}
