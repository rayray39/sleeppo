"use client";

import { PencilIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SleepRecord } from "@/lib/db";
import { formatDisplayDate } from "@/lib/dates";

const TRUNCATE_AT = 20;

/** First 20 characters, with an ellipsis only when something was cut. */
function truncate(log: string): string {
  return log.length > TRUNCATE_AT ? `${log.slice(0, TRUNCATE_AT)}…` : log;
}

export default function SleepRecordsTable({
  records,
  onEdit,
}: {
  records: SleepRecord[];
  onEdit: (record: SleepRecord) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg bg-zinc-100">
      <Table id="sleepRecordsTable">
        <TableHeader>
          <TableRow>
            <TableHead className="text-zinc-900">Date</TableHead>
            <TableHead className="text-zinc-900">Sleep Log</TableHead>
            <TableHead className="text-zinc-900">Quality</TableHead>
            <TableHead className="w-12 sr-only">Edit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {records.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-zinc-900/60">
                No sleep records yet.
              </TableCell>
            </TableRow>
          ) : (
            records.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="text-zinc-900 whitespace-nowrap">
                  {formatDisplayDate(record.sleepDate)}
                </TableCell>
                <TableCell className="text-zinc-900">
                  {truncate(record.sleepLog)}
                </TableCell>
                <TableCell className="text-zinc-900">
                  {record.sleepQuality}
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    id="editSleepLogButton"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onEdit(record)}
                    aria-label={`Edit sleep record for ${formatDisplayDate(record.sleepDate)}`}
                  >
                    <PencilIcon />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
