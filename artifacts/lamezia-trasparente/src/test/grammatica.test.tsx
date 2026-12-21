import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Grammatica } from "@/pages/Grammatica";
import { lessons } from "@/data/grammatica.json";

afterEach(() => {
  cleanup();
  localStorage.removeItem("lt:grammatica:v1");
  window.history.replaceState(null, "", "/");
});

it("corregge gli esercizi e conserva una sola volta ogni lezione risolta", () => {
  localStorage.removeItem("lt:grammatica:v1");
  lessons.forEach((lesson, i) => {
    window.history.replaceState(null, "", "/grammatica/?lezione=" + lesson.id);
    const view = render(<Grammatica />);
    const progress = screen.getByRole("progressbar") as HTMLProgressElement;
    expect(progress.value).toBe(i);
    fireEvent.click(screen.getByText(lesson.options[lesson.answer ? 0 : 1], { selector: "button" }));
    expect(progress.value).toBe(i);
    const correct = screen.getByText(lesson.options[lesson.answer], { selector: "button" });
    fireEvent.click(correct);
    fireEvent.click(correct);
    expect(screen.getByRole("status").textContent).toContain(lesson.feedback);
    expect(progress.value).toBe(i + 1);
    view.unmount();
  });
});
