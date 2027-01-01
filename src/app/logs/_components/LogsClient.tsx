"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

import type { SleepRecord } from "@/lib/db";
import { fromISODate, isInWindow, toISODate } from "@/lib/dates";
import RecordSleepLogDialog, { type DialogMode } from "./RecordSleepLogDialog";
import SleepRecordsTable from "./SleepRecordsTable";

/** The browser's date does not change under us mid-session, so nothing to subscribe to. */
const subscribe = () => () => {};

export default function LogsClient({
  bufferedRecords,
  serverToday,
}: {
  bufferedRecords: SleepRecord[];
  serverToday: string;
}) {
  // "Today" comes from the browser. During SSR there is no browser, so the
  // server's date stands in until hydration swaps it.
  const today = useSyncExternalStore(
    subscribe,
    () => toISODate(new Date()),
    () => serverToday
  );

  const [records, setRecords] = useState(bufferedRecords);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<DialogMode>("create");
  const [editing, setEditing] = useState<SleepRecord | null>(null);

  // The server sent a buffered range; narrow it to the browser's own window.
  // No refetch needed on mount, whatever the browser's date turns out to be.
  const visibleRecords = useMemo(() => {
    const todayDate = fromISODate(today);
    return records.filter((record) => isInWindow(record.sleepDate, todayDate));
  }, [records, today]);

  const refresh = useCallback(async (forDate: string) => {
    const response = await fetch(
      `/api/database?today=${encodeURIComponent(forDate)}`,
      { cache: "no-store" }
    );
    if (!response.ok) return;
    const data = (await response.json()) as { records: SleepRecord[] };
    setRecords(data.records);
  }, []);

  function handleStartCreate() {
    setMode("create");
    setEditing(null);
  }

  function handleEdit(record: SleepRecord) {
    setMode("edit");
    setEditing(record);
    setOpen(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <SleepRecordsTable records={visibleRecords} onEdit={handleEdit} />

      <div className="flex justify-end">
        <RecordSleepLogDialog
          open={open}
          onOpenChange={setOpen}
          mode={mode}
          record={editing}
          takenDates={visibleRecords.map((record) => record.sleepDate)}
          today={today}
          onStartCreate={handleStartCreate}
          onSaved={() => void refresh(today)}
        />
      </div>
    </div>
  );
}
