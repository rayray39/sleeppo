import { connection } from "next/server";
import type { NextRequest } from "next/server";

import {
  getRecordByDate,
  getRecordsInWindow,
  insertRecord,
  updateRecord,
} from "@/lib/db";
import { fromISODate, isInWindow, isValidISODate, toISODate } from "@/lib/dates";

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * "Today" is the browser's local date, sent as `?today=YYYY-MM-DD` on GET and
 * in the body on POST. It falls back to the server's date when absent.
 *
 * A browser can legitimately sit one day either side of the server because of
 * timezones; anything further is not a timezone, so the server's date stands.
 */
function resolveToday(value: unknown): Date {
  // Local midnight, so the comparison below is not skewed by the time of day.
  const serverToday = fromISODate(toISODate(new Date()));
  if (!isValidISODate(value)) return serverToday;

  const claimed = fromISODate(value);
  const drift = Math.abs(claimed.getTime() - serverToday.getTime());
  return drift <= DAY_MS ? claimed : serverToday;
}

function badRequest(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  // better-sqlite3 is synchronous; wait for a real request so the read is
  // never folded into the prerendered static shell.
  await connection();

  const today = resolveToday(request.nextUrl.searchParams.get("today"));
  return Response.json({ records: getRecordsInWindow(today) });
}

export async function POST(request: NextRequest) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("request body must be valid JSON.");
  }

  const { sleepDate, sleepLog, sleepQuality, today } = (body ?? {}) as Record<
    string,
    unknown
  >;

  if (!isValidISODate(sleepDate)) {
    return badRequest("sleepDate must be a YYYY-MM-DD date.");
  }
  if (!isInWindow(sleepDate, resolveToday(today))) {
    return badRequest("sleepDate must fall within the last 7 days.");
  }
  if (typeof sleepLog !== "string" || sleepLog.trim() === "") {
    return badRequest("sleep log cannot be empty.");
  }
  if (
    typeof sleepQuality !== "number" ||
    !Number.isInteger(sleepQuality) ||
    sleepQuality < 1 ||
    sleepQuality > 5
  ) {
    return badRequest("sleepQuality must be an integer between 1 and 5.");
  }
  if (getRecordByDate(sleepDate)) {
    return badRequest(
      "a sleep record already exists for that date. Edit it from the table instead.",
      409
    );
  }

  const record = insertRecord({
    sleepDate,
    sleepLog: sleepLog.trim(),
    sleepQuality,
  });
  return Response.json({ record }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("request body must be valid JSON.");
  }

  const { id, sleepLog, sleepQuality } = (body ?? {}) as Record<string, unknown>;

  if (typeof id !== "string" || id === "") {
    return badRequest("id is required.");
  }
  if (typeof sleepLog !== "string" || sleepLog.trim() === "") {
    return badRequest("sleep log cannot be empty.");
  }
  if (
    typeof sleepQuality !== "number" ||
    !Number.isInteger(sleepQuality) ||
    sleepQuality < 1 ||
    sleepQuality > 5
  ) {
    return badRequest("sleepQuality must be an integer between 1 and 5.");
  }

  const record = updateRecord({
    id,
    sleepLog: sleepLog.trim(),
    sleepQuality,
  });
  if (!record) {
    return badRequest("no sleep record found with that id.", 404);
  }

  return Response.json({ record });
}
