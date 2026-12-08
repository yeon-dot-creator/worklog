import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatKoreanDate, isValidDate } from "@/lib/date";
import { ENTRY_COLUMNS, type WorkEntry } from "@/lib/types";
import DayEntries from "./DayEntries";

export const dynamic = "force-dynamic";

export default async function LogPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isValidDate(date)) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("work_entries")
    .select(ENTRY_COLUMNS)
    .eq("log_date", date)
    .order("created_at", { ascending: true });

  return (
    <>
      <header className="top">
        <h1><Link href="/">← 목록</Link></h1>
        <strong>{formatKoreanDate(date)}</strong>
      </header>
      <DayEntries date={date} initial={(data ?? []) as WorkEntry[]} />
    </>
  );
}
