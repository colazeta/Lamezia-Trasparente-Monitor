// Sunrise and sunset are shared by the two landscapes, so the title dot and
// the theme switch work the same way on a phone and on a wide screen.
import { clamp, easeOut, overshoot, time } from "./clock";

/** The engraving without sun, clouds and swallows, which move on their own. */
export const ENGRAVING_PLATE = "/lamezia-incisione-paesaggio.webp";

export type Sky = {
  night: boolean;
  setting: number;
  rising: number;
  whenSet: (() => void) | null;
  dotSent: boolean;
};
export const createSky = (night: boolean): Sky => ({
  night,
  setting: 0,
  rising: 0,
  whenSet: null,
  dotSent: false,
});

const SUNSET = 520;

export function startSunset(sky: Sky, whenSet: () => void) {
  if (sky.setting) return;
  sky.whenSet = whenSet;
  sky.night = !sky.night;
  sky.setting = time();
}

/** 0 below the horizon, 1 in its place. */
export function height(sky: Sky, now: number, first: number) {
  if (sky.setting) {
    const value = 1 - clamp((now - sky.setting) / SUNSET) ** 2;
    if (now - sky.setting > SUNSET) {
      sky.setting = 0;
      sky.rising = now;
      sky.whenSet?.();
      sky.whenSet = null;
    }
    return value;
  }
  if (sky.rising) return overshoot(clamp((now - sky.rising) / 1500));
  return easeOut(clamp(first));
}
/** While it sets, the disc keeps the colour it had. */
export const isMoon = (sky: Sky) => (sky.setting ? !sky.night : sky.night);
