import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { returnToList, useListReturn } from "@/components/layout/useListReturn";

function List({ ready = true }: { ready?: boolean }) {
  const { root, remember, setValue, value, id } = useListReturn();
  return (
    <div ref={root} onClickCapture={remember}>
      <input value={value} onChange={(e) => setValue(e.target.value)} />
      {ready && <a href="/detail" data-entry={id} onClick={(e) => e.preventDefault()}>Record</a>}
    </div>
  );
}

afterEach(() => {
  history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

it("recovers a list by entry, keeps other history fields and never persists the query", () => {
  history.replaceState({ other: 42 }, "", "/list");
  const list = render(<List />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "private query" } });
  const link = screen.getByRole("link");
  fireEvent.click(link, { ctrlKey: true });
  expect(history.state).toEqual({ other: 42 });
  fireEvent.click(link);
  const state = history.state;
  expect(state).toEqual({ other: 42, lumeraList: link.dataset.entry });
  list.unmount();

  history.replaceState(null, "", "/list");
  const fresh = render(<List />);
  expect(screen.getByRole("textbox")).toHaveValue("");
  fresh.unmount();

  history.replaceState(state, "", "/list");
  render(<List />);
  expect(screen.getByRole("textbox")).toHaveValue("private query");
  expect(screen.getByRole("link")).toHaveFocus();
});

it("only traverses history for the matching direct visit", () => {
  const back = vi.spyOn(history, "back").mockImplementation(() => {});
  history.replaceState(null, "", "/list?q=1");
  const list = render(<List />);
  fireEvent.click(screen.getByRole("link"));
  const lumeraFrom = history.state.lumeraList;
  list.unmount();
  history.pushState({ lumeraFrom }, "", "/detail");
  render(
    <a href="/list?q=1" onClickCapture={returnToList} onClick={e => e.preventDefault()}>
      Return
    </a>,
  );
  const link = screen.getByRole("link");
  fireEvent.click(link, { metaKey: true });
  expect(back).not.toHaveBeenCalled();
  fireEvent.click(link);
  expect(back).toHaveBeenCalledTimes(1);
  history.replaceState({ lumeraFrom }, "", "/related");
  fireEvent.click(link);
  expect(back).toHaveBeenCalledTimes(1);
});

function rememberRecord() {
  history.replaceState(null, "", "/list");
  const list = render(<List />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "query" } });
  fireEvent.click(screen.getByRole("link"));
  list.unmount();
}

it("restores focus when the remembered link is rendered late", async () => {
  rememberRecord();
  const view = render(<List ready={false} />);
  expect(screen.getByRole("textbox")).toHaveValue("query");
  expect(screen.queryByRole("link")).toBeNull();
  view.rerender(<List />);
  await waitFor(() => expect(screen.getByRole("link")).toHaveFocus());
});

it("does not steal focus after the reader resumes interacting", async () => {
  rememberRecord();
  const view = render(<List ready={false} />);
  const input = screen.getByRole("textbox");
  input.focus();
  fireEvent.keyDown(input, { key: "Tab" });
  await act(async () => view.rerender(<List />));
  expect(input).toHaveFocus();
  expect(screen.getByRole("link")).not.toHaveFocus();
});

it("does not restore late links from another route", async () => {
  rememberRecord();
  const view = render(<List ready={false} />);
  history.replaceState(null, "", "/another");
  await act(async () => view.rerender(<List />));
  expect(screen.getByRole("link")).not.toHaveFocus();
});

it("does not focus a late link after the reader scrolls", async () => {
  rememberRecord();
  const view = render(<List ready={false} />);
  fireEvent.wheel(screen.getByRole("textbox"), { deltaY: 100 });
  await act(async () => view.rerender(<List />));
  expect(screen.getByRole("link")).not.toHaveFocus();
});

it("bounds the wait for a missing link", async () => {
  vi.useFakeTimers();
  try {
    rememberRecord();
    const view = render(<List ready={false} />);
    act(() => vi.advanceTimersByTime(3100));
    await act(async () => view.rerender(<List />));
    expect(screen.getByRole("link")).not.toHaveFocus();
  } finally {
    vi.useRealTimers();
  }
});

it("does not mistake the browser's page-shell focus on traversal for a new selection", async () => {
  rememberRecord();
  const view = render(<main id="contenuto-principale" tabIndex={-1}><List ready={false} /></main>);
  screen.getByRole("main").focus();
  view.rerender(<main id="contenuto-principale" tabIndex={-1}><List /></main>);
  await waitFor(() => expect(screen.getByRole("link")).toHaveFocus());
});

it("cancels restoration when another control receives focus without a key event", async () => {
  rememberRecord();
  const view = render(<List ready={false} />);
  const input = screen.getByRole("textbox");
  input.focus();
  await act(async () => view.rerender(<List />));
  expect(input).toHaveFocus();
});

it("restores a still-mounted list on a fast history traversal", async () => {
  history.replaceState(null, "", "/list");
  render(<List />);
  const link = screen.getByRole("link");
  fireEvent.click(link);
  const state = history.state;
  const shell = document.createElement("main");
  shell.tabIndex = -1;
  document.body.appendChild(shell);
  try {
    history.pushState(null, "", "/detail");
    shell.focus();
    history.replaceState(state, "", "/list");
    await act(async () => window.dispatchEvent(new PopStateEvent("popstate", { state })));
    await waitFor(() => expect(link).toHaveFocus());
  } finally { shell.remove(); }
});

it("does not borrow a remembered point for another collection during traversal", async () => {
  history.replaceState(null, "", "/list");
  render(<List />);
  fireEvent.click(screen.getByRole("link"));
  const state = history.state;
  history.replaceState(state, "", "/other-list");
  const input = screen.getByRole("textbox");
  input.focus();
  await act(async () => window.dispatchEvent(new PopStateEvent("popstate", { state })));
  expect(input).toHaveFocus();
});
