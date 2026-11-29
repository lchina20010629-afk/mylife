import { ingestRetired } from "@/lib/ingest-retired";

export function POST() {
  return ingestRetired();
}
