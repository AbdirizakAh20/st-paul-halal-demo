import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, CheckCircle2, LoaderCircle, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { business } from "@/config/business";
import { submitLead } from "@/lib/leads";
import type { LeadSource } from "@/lib/leadSchema";
import { bookingSchema, SENSITIVE_NOTE_MESSAGE, type BookingFormValues } from "./bookingSchema";
import { formatTimeLabel, getAvailableTimeSlots, getLocalDateKey } from "./timeSlots";

const defaultValues: BookingFormValues = {
  name: "",
  phone: "",
  date: "",
  time: "",
  note: "",
};

function formatAppointmentDate(value: string): string {
  const date = new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

type BookingFormProps = { idPrefix?: string; compact?: boolean; source?: LeadSource };

export function BookingForm({ idPrefix = "booking", compact = false, source = "main form" }: BookingFormProps = {}) {
  const saveLead = useServerFn(submitLead);
  const [submitted, setSubmitted] = useState<BookingFormValues | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues,
  });

  const selectedDate = watch("date");
  const availableSlots = useMemo(() => getAvailableTimeSlots(selectedDate), [selectedDate]);
  const dateRegistration = register("date");

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);

    if (!getAvailableTimeSlots(values.date).some((slot) => slot.value === values.time)) {
      setError("time", { type: "validate", message: "Choose an available time." });
      return;
    }

    const failMessage = `We couldn’t save your request. Please try again or call ${business.phone.display}.`;
    try {
      const result = await saveLead({ data: { ...values, source } });
      if (result.ok) return setSubmitted(values);
      if (result.error === "note") return setError("note", { type: "validate", message: SENSITIVE_NOTE_MESSAGE });
      if (result.error === "limit") {
        return setSubmitError(`This phone number has reached today’s request limit. Please call ${business.phone.display}.`);
      }
      if (result.error === "invalid") {
        return setSubmitError(`Please check your details and choose an available time, or call ${business.phone.display}.`);
      }
      setSubmitError(failMessage);
    } catch {
      setSubmitError(failMessage);
    }
  });

  if (submitted) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 shadow-sm sm:p-8" role="status" aria-live="polite">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <h3 className="mt-5 font-display text-2xl font-semibold text-primary">Your demo booking is ready</h3>
        <p className="mt-4 text-lg text-foreground">
          {formatAppointmentDate(submitted.date)} at {formatTimeLabel(submitted.time)}
        </p>
        <p className="mt-4 rounded-md bg-secondary p-4 font-semibold text-secondary-foreground">
          Request received. This is a demo site — to make sure your appointment is set, please call{" "}
          {business.phone.display}.
        </p>
        <p className="mt-5 text-lg text-muted-foreground">
          For a real appointment or to change your time, call{" "}
          <a href={`tel:${business.phone.tel}`} className="font-semibold text-primary underline underline-offset-4">
            {business.phone.display}
          </a>
          .
        </p>
        <Button
          type="button"
          variant="outline"
          size="xl"
          className="mt-7 w-full sm:w-auto"
          onClick={() => {
            reset(defaultValues);
            setSubmitted(null);
          }}
        >
          Book another appointment
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={compact ? "rounded-lg border border-border bg-card p-4" : "rounded-lg border border-border bg-card p-5 shadow-sm sm:p-8"}
      aria-label="Money transfer appointment form"
    >
      <fieldset disabled={isSubmitting} className="space-y-5">
        <div>
          <Label htmlFor={`${idPrefix}-name`} className="text-base font-semibold">
            Name
          </Label>
          <Input
            id={`${idPrefix}-name`}
            autoComplete="name"
            placeholder="Your full name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${idPrefix}-name-error` : undefined}
            className="mt-2 h-12 bg-card text-base md:text-base"
            {...register("name")}
          />
          {errors.name && (
            <p id={`${idPrefix}-name-error`} role="alert" className="mt-2 text-sm font-medium text-destructive">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor={`${idPrefix}-phone`} className="text-base font-semibold">
            Phone
          </Label>
          <Input
            id={`${idPrefix}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="(651) 555-0123"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${idPrefix}-phone-error` : undefined}
            className="mt-2 h-12 bg-card text-base md:text-base"
            {...register("phone")}
          />
          {errors.phone && (
            <p id={`${idPrefix}-phone-error`} role="alert" className="mt-2 text-sm font-medium text-destructive">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div className={compact ? "grid gap-5" : "grid gap-5 sm:grid-cols-2"}>
          <div>
            <Label htmlFor={`${idPrefix}-date`} className="text-base font-semibold">
              Date
            </Label>
            <Input
              id={`${idPrefix}-date`}
              type="date"
              min={getLocalDateKey()}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? `${idPrefix}-date-error` : undefined}
              className="mt-2 h-12 bg-card text-base md:text-base"
              {...dateRegistration}
              onChange={(event) => {
                void dateRegistration.onChange(event);
                setValue("time", "");
              }}
            />
            {errors.date && (
              <p id={`${idPrefix}-date-error`} role="alert" className="mt-2 text-sm font-medium text-destructive">
                {errors.date.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor={`${idPrefix}-time`} className="text-base font-semibold">
              Time
            </Label>
            <select
              id={`${idPrefix}-time`}
              aria-invalid={Boolean(errors.time)}
              aria-describedby={errors.time ? `${idPrefix}-time-error` : `${idPrefix}-time-help`}
              className="mt-2 flex h-12 w-full rounded-md border border-input bg-card px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!selectedDate || availableSlots.length === 0 || isSubmitting}
              {...register("time")}
            >
              <option value="">Choose a time</option>
              {availableSlots.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
            {errors.time ? (
              <p id={`${idPrefix}-time-error`} role="alert" className="mt-2 text-sm font-medium text-destructive">
                {errors.time.message}
              </p>
            ) : (
              <p id={`${idPrefix}-time-help`} className="mt-2 text-sm text-muted-foreground">
                {selectedDate && availableSlots.length === 0
                  ? "No times left today — please choose another date."
                  : "Available every 30 minutes."}
              </p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor={`${idPrefix}-note`} className="text-base font-semibold">
            Note <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id={`${idPrefix}-note`}
            rows={compact ? 2 : 4}
            maxLength={500}
            placeholder="Anything you'd like us to know"
            aria-invalid={Boolean(errors.note)}
            aria-describedby={errors.note ? `${idPrefix}-note-error` : `${idPrefix}-note-help`}
            className="mt-2 bg-card text-base md:text-base"
            {...register("note")}
          />
          {errors.note ? (
            <p id={`${idPrefix}-note-error`} role="alert" className="mt-2 text-sm font-medium text-destructive">
              {errors.note.message}
            </p>
          ) : (
            <p id={`${idPrefix}-note-help`} className="mt-2 text-sm text-muted-foreground">
              Please don’t include financial or ID details.
            </p>
          )}
        </div>
      </fieldset>

      <div className="mt-6 border-l-4 border-gold bg-secondary p-4 text-base text-secondary-foreground">
        <p className="font-semibold">We only need your name and phone.</p>
        <p className="mt-1">No bank, card or ID details are collected online.</p>
      </div>

      {submitError && (
        <p role="alert" className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-4 text-base font-medium text-destructive">
          {submitError}
        </p>
      )}

      <Button type="submit" variant="gold" size="xl" className="mt-5 w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <LoaderCircle className="animate-spin" aria-hidden="true" /> Booking…
          </>
        ) : (
          <>
            <CalendarCheck aria-hidden="true" /> Book Appointment
          </>
        )}
      </Button>
      <a
        href={`tel:${business.phone.tel}`}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 text-base font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
      >
        <Phone className="size-4" aria-hidden="true" /> Or call {business.phone.display}
      </a>
    </form>
  );
}
