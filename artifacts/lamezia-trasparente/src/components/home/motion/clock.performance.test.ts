import { expect, it, vi } from "vitest";

it("cancels the frame on pause and on leaving the last scene", async () => {
  vi.resetModules();
  const cancel = vi.fn();
  const draw = vi.fn();
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal("requestAnimationFrame", vi.fn().mockReturnValueOnce(7).mockReturnValueOnce(8));
  vi.stubGlobal("cancelAnimationFrame", cancel);
  const old = localStorage.getItem("lt-home-ferma");
  let leave: (() => void) | undefined;
  try {
    localStorage.removeItem("lt-home-ferma");
    const { play, setPaused, wake } = await import("./clock");
    leave = play(document.body, { visible: true, draw });
    wake();
    setPaused(true);
    expect(cancel).toHaveBeenCalledWith(7);
    expect(draw).toHaveBeenCalledWith(expect.any(Number), 0, true);
    setPaused(false);
    leave();
    leave = undefined;
    expect(cancel).toHaveBeenCalledWith(8);
  } finally {
    leave?.();
    if (old === null) localStorage.removeItem("lt-home-ferma");
    else localStorage.setItem("lt-home-ferma", old);
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
