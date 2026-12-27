import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { returnToList, useListReturn } from "@/components/layout/useListReturn";

function List() {
  const { root, remember, setValue, value, id } = useListReturn();
  return (
    <div ref={root} onClickCapture={remember}>
      <input value={value} onChange={(e) => setValue(e.target.value)} />
      <a href="/detail" data-entry={id} onClick={(e) => e.preventDefault()}>Record</a>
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
