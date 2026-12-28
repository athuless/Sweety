// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import ReadingModal from "./ReadingModal.jsx";
import api from "../services/api.js";

vi.mock("../services/api.js", () => ({ default: { post: vi.fn(), put: vi.fn() } }));
afterEach(() => { cleanup(); vi.resetAllMocks(); });

function openForm(reading) {
  const onSaved = vi.fn();
  render(<ReadingModal date="2026-12-25" timeSlot="after_lunch" label="After lunch"
    reading={reading} onClose={vi.fn()} onLogout={vi.fn()} onSaved={onSaved} />);
  return { input: screen.getByRole("spinbutton"), onSaved };
}

test.each(["40", "600"])("saves boundary value %s as a number", async value => {
  const { input, onSaved } = openForm();
  fireEvent.change(input, { target: { value } });
  fireEvent.click(screen.getByText("Save reading"));
  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(api.post).toHaveBeenCalledWith("/readings", {
    readingDate: "2026-12-25", timeSlot: "after_lunch", glucoseMgDl: Number(value)
  });
});

test.each(["", "39", "601", "90.5"])("blocks invalid input %s", value => {
  const { input } = openForm();
  fireEvent.change(input, { target: { value } });
  fireEvent.submit(input.form);
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(api.post).not.toHaveBeenCalled();
});

test("prefills and updates the selected record", async () => {
  const { input, onSaved } = openForm({ id: 8, glucoseMgDl: 115 });
  expect(input.value).toBe("115");
  fireEvent.change(input, { target: { value: "130" } });
  fireEvent.click(screen.getByText("Update reading"));
  await waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  expect(api.put).toHaveBeenCalledWith("/readings/8", expect.objectContaining({ glucoseMgDl: 130 }));
  expect(api.post).not.toHaveBeenCalled();
});

test("shows a duplicate error without closing", async () => {
  api.post.mockRejectedValueOnce({ response: { status: 409, data: { message: "Already recorded" } } });
  const { input, onSaved } = openForm();
  fireEvent.change(input, { target: { value: "120" } });
  fireEvent.click(screen.getByText("Save reading"));
  expect((await screen.findByRole("alert")).textContent).toBe("Already recorded");
  expect(onSaved).not.toHaveBeenCalled();
});
