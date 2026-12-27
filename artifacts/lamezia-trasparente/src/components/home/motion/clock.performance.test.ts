import { expect, it, vi } from "vitest";

it("cancels the frame on pause and on leaving the last scene", async () => {
  vi.resetModules();
  const cancel = vi.fn();
  const draw = vi.fn();
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal("requestAnimationFrame", vi.fn().mockReturnValueOnce(7).mockReturnValueOnce(8).mockReturnValueOnce(9));
  vi.stubGlobal("cancelAnimationFrame", cancel);
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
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
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event("visibilitychange"));
    expect(cancel).toHaveBeenCalledWith(8);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event("visibilitychange"));
    leave();
    leave = undefined;
    expect(cancel).toHaveBeenCalledWith(9);
  } finally {
    leave?.();
    if (old === null) localStorage.removeItem("lt-home-ferma");
    else localStorage.setItem("lt-home-ferma", old);
    hidden.mockRestore();
    vi.unstubAllGlobals();
    vi.resetModules();
  }
});
