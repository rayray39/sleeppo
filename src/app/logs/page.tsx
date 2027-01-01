import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getRecordsFrom } from "@/lib/db";
import { addDays, toISODate } from "@/lib/dates";
import LogsClient from "./_components/LogsClient";

export default function LogsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Sleep logs
        </h1>
        <Button variant="ghost" size="sm" render={<Link href="/" />}>
          <ArrowLeftIcon />
          Home
        </Button>
      </div>
      <p className="text-sm text-zinc-900/70">
        Your sleep records for the last 7 days.
      </p>

      <Suspense fallback={<LogsFallback />}>
        <LogsData />
      </Suspense>
    </main>
  );
}

async function LogsData() {
  // better-sqlite3 is synchronous, so io() keeps this read out of the
  // prerendered static shell.
  await io();
  const now = new Date();
  // One day of slack either side of the server's date, so the browser's own
  // 7-day window is always fully covered by what we send.
  const buffered = getRecordsFrom(toISODate(addDays(now, -8)));
  return <LogsClient bufferedRecords={buffered} serverToday={toISODate(now)} />;
}

function LogsFallback() {
  return (
    <div className="h-64 animate-pulse rounded-lg bg-zinc-100" aria-hidden />
  );
}
