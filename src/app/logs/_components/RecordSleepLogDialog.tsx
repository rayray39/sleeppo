"use client";

import { useMemo, useState } from "react";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import type { SleepRecord } from "@/lib/db";
import {
  addDays,
  formatDisplayDate,
  fromISODate,
  getWindow,
  toISODate,
} from "@/lib/dates";

export const DEFAULT_QUALITY = 3;

export type DialogMode = "create" | "edit";

type SharedProps = {
  mode: DialogMode;
  record: SleepRecord | null;
  takenDates: string[];
  today: string;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

export default function RecordSleepLogDialog({
  open,
  onStartCreate,
  ...shared
}: SharedProps & {
  open: boolean;
  onStartCreate: () => void;
}) {
  // Remounting the form on each open resets it, so no effect is needed.
  const formKey = `${shared.mode}-${shared.record?.id ?? "new"}`;

  return (
    <Dialog open={open} onOpenChange={shared.onOpenChange}>
      <DialogTrigger
        render={<Button id="logSleepRecordButton" onClick={onStartCreate} />}
      >
        Record
      </DialogTrigger>

      <DialogContent id="recordSleepLogDialog" className="bg-zinc-100">
        <SleepLogForm key={formKey} {...shared} />
      </DialogContent>
    </Dialog>
  );
}

function SleepLogForm({
  mode,
  record,
  takenDates,
  today,
  onOpenChange,
  onSaved,
}: SharedProps) {
  const todayDate = useMemo(() => fromISODate(today), [today]);
  const window = useMemo(() => getWindow(todayDate), [todayDate]);
  const yesterday = toISODate(addDays(todayDate, -1));

  const isEdit = mode === "edit" && record !== null;

  const [sleepDate, setSleepDate] = useState(
    isEdit ? record.sleepDate : yesterday
  );
  const [sleepLog, setSleepLog] = useState(isEdit ? record.sleepLog : "");
  const [sleepQuality, setSleepQuality] = useState(
    isEdit ? record.sleepQuality : DEFAULT_QUALITY
  );
  const [showLogError, setShowLogError] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const isDuplicateDate = !isEdit && takenDates.includes(sleepDate);
  const logIsEmpty = sleepLog.trim() === "";
  const logError = showLogError && logIsEmpty;

  async function handleSave() {
    if (logIsEmpty) {
      setShowLogError(true);
      return;
    }
    if (isDuplicateDate) return;

    setSaving(true);
    setSubmitError(null);

    const method = isEdit ? "PATCH" : "POST";
    const body = isEdit
      ? { id: record.id, sleepLog: sleepLog.trim(), sleepQuality }
      : { sleepDate, sleepLog: sleepLog.trim(), sleepQuality, today };

    try {
      const response = await fetch("/api/database", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setSubmitError(data?.error ?? "Could not save the sleep record.");
        setSaving(false);
        return;
      }

      onSaved();
      onOpenChange(false);
    } catch {
      setSubmitError("Could not reach the server.");
      setSaving(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-zinc-900">
          Sleep log for {formatDisplayDate(sleepDate)}
        </DialogTitle>
        <DialogDescription>
          Write how you felt and rate the quality of your sleep.
        </DialogDescription>

        <FieldGroup className="pt-2">
          <Field>
            <FieldLabel htmlFor="sleepRecordDatePicker" className="text-zinc-900">
              Date
            </FieldLabel>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger
                render={
                  <Button
                    id="sleepRecordDatePicker"
                    variant="outline"
                    disabled={isEdit}
                    className="justify-between font-normal"
                  />
                }
              >
                {formatDisplayDate(sleepDate)}
                <CalendarIcon />
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={fromISODate(sleepDate)}
                  defaultMonth={fromISODate(sleepDate)}
                  disabled={{
                    before: fromISODate(window.from),
                    after: fromISODate(window.to),
                  }}
                  onSelect={(date) => {
                    if (!date) return;
                    setSleepDate(toISODate(date));
                    setCalendarOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>
            {isDuplicateDate && (
              <FieldError>
                A sleep record already exists for this date. Edit that entry
                from the table instead.
              </FieldError>
            )}
          </Field>

          <Field data-invalid={logError || undefined}>
            <FieldLabel htmlFor="sleepLogTextArea" className="text-zinc-900">
              Sleep Log
            </FieldLabel>
            <Textarea
              id="sleepLogTextArea"
              rows={6}
              value={sleepLog}
              onChange={(event) => {
                setSleepLog(event.target.value);
                if (event.target.value.trim() !== "") setShowLogError(false);
              }}
              data-invalid={logError || undefined}
              aria-invalid={logError || undefined}
              className="bg-white"
            />
            {logError && <FieldError>sleep log cannot be empty.</FieldError>}
          </Field>

          <Field>
            <FieldLabel htmlFor="sleepQualitySlider" className="text-zinc-900">
              Rate your sleep (1 - 5). Currently: {sleepQuality}
            </FieldLabel>
            <Slider
              id="sleepQualitySlider"
              min={1}
              max={5}
              step={1}
              value={[sleepQuality]}
              onValueChange={(value) => {
                setSleepQuality(Array.isArray(value) ? value[0] : value);
              }}
            />
          </Field>

          {submitError && <FieldError>{submitError}</FieldError>}
        </FieldGroup>
      </DialogHeader>

      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button
          id="saveSleepLogButton"
          onClick={handleSave}
          disabled={saving || isDuplicateDate}
        >
          {saving ? "Saving…" : "Save record"}
        </Button>
      </DialogFooter>
    </>
  );
}
