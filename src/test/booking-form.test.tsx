import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BookingForm } from "@/components/booking/BookingForm";
import { getLocalDateKey } from "@/components/booking/timeSlots";
import { submitLead } from "@/lib/leads";

vi.mock("@/lib/leads", () => ({ submitLead: vi.fn() }));

const mockedSubmitLead = vi.mocked(submitLead);

function fillValidForm() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Amina Ali" } });
  fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "(651) 603-8622" } });
  fireEvent.change(screen.getByLabelText("Date"), { target: { value: getLocalDateKey(tomorrow) } });
  fireEvent.change(screen.getByLabelText("Time"), { target: { value: "09:00" } });
}

describe("Booking form submission states", () => {
  beforeEach(() => {
    mockedSubmitLead.mockReset();
  });

  it("shows loading and then the selected appointment on success", async () => {
    let finishSubmission: (() => void) | undefined;
    mockedSubmitLead.mockReturnValue(
      new Promise<void>((resolve) => {
        finishSubmission = resolve;
      }),
    );
    render(<BookingForm />);
    fillValidForm();

    fireEvent.click(screen.getByRole("button", { name: "Book Appointment" }));
    expect(await screen.findByRole("button", { name: "Booking…" })).toBeDisabled();

    await act(async () => finishSubmission?.());

    expect(await screen.findByRole("heading", { name: "Your demo booking is ready" })).toBeInTheDocument();
    expect(screen.getByText(/at 9:00 AM/)).toBeInTheDocument();
    expect(screen.getByText("Demo only: this booking was not sent to the store.")).toBeInTheDocument();
  });

  it("shows an error and allows another attempt when submission fails", async () => {
    mockedSubmitLead.mockRejectedValueOnce(new Error("Demo failure"));
    render(<BookingForm />);
    fillValidForm();

    fireEvent.click(screen.getByRole("button", { name: "Book Appointment" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("We couldn’t complete this demo booking.");
    expect(screen.getByRole("button", { name: "Book Appointment" })).toBeEnabled();
    expect(mockedSubmitLead).toHaveBeenCalledTimes(1);
  });
});
