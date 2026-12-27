import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ScordovilloProgrammeContext } from "@/components/ScordovilloProgrammeContext";
import { SCORDOVILLO_DISCUSSION_IDS } from "@/data/proposalScoutingUpdates20261120Scordovillo";

const proposals = [{ id: SCORDOVILLO_DISCUSSION_IDS[0] }];

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

function installAnimationFrame() {
  let callback: FrameRequestCallback | undefined;
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((next) => {
    callback = next;
    return 17;
  });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => { callback = undefined; });
  return () => {
    const next = callback;
    callback = undefined;
    act(() => next?.(0));
  };
}

describe("Scordovillo programme links", () => {
  it("focuses and scrolls the intended heading when opening a cold article link", () => {
    window.history.replaceState(null, "", "/proposte-civiche/#scordovillo-lavoro");
    const flush = installAnimationFrame();
    render(<ScordovilloProgrammeContext proposals={proposals} />);
    const heading = screen.getByRole("heading", { name: "INTRECCI: orientamento al lavoro e tirocini" });
    const scroll = vi.fn();
    Object.defineProperty(heading, "scrollIntoView", { value: scroll });
    flush();
    expect(heading).toHaveFocus();
    expect(scroll).toHaveBeenCalledOnce();
    expect(scroll).toHaveBeenCalledWith({ block: "start" });
  });

  it("does not capture other fragments, and handles a later link to the programme update", () => {
    window.history.replaceState(null, "", "/proposte-civiche/#archivio-proposte");
    const flush = installAnimationFrame();
    render(<ScordovilloProgrammeContext proposals={proposals} />);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    const heading = screen.getByRole("heading", { name: "Scordovillo: tre demolizioni e 15 persone ricollocate" });
    window.history.replaceState(null, "", "/proposte-civiche/#scordovillo-avanzamento");
    act(() => window.dispatchEvent(new Event("hashchange")));
    flush();
    expect(heading).toHaveFocus();
  });

  it("does not reinsert content removed by archive filters", () => {
    window.history.replaceState(null, "", "/proposte-civiche/#scordovillo-lavoro");
    const flush = installAnimationFrame();
    render(<ScordovilloProgrammeContext proposals={[]} />);
    flush();
    expect(screen.queryByRole("heading", { name: /INTRECCI/ })).not.toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });
});
