// Decides which display mode the next start on Linux uses. Returns what to remember, or null to change nothing.
// now: x11 = running in the older mode, fps = chances to draw per second, busy = ms of work per picture,
// hz = the screen's speed, 0 when the desktop does not say.
const HELD = 66, TRIES = 3;
exports.nextPace = (saved, now) => {
  const tries = saved.tries || 0;
  if (!(now.fps > 0) || saved.sure) return null;
  if (now.x11) return now.fps > HELD ? { mode: "x11", tries, sure: true } : { mode: "", tries: TRIES };
  if (tries >= TRIES || now.fps > HELD || now.fps < 50) return null;
  if (now.hz && now.hz < HELD) return null; // a 60 Hz screen: nothing to gain
  if (now.busy > 10) return null; // the computer is at its limit, not the desktop
  return { mode: "x11", tries: tries + 1 };
};
