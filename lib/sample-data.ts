import archiveJson from "@/data/index.json";
import issueJson from "@/data/daily/2026-08-05.json";
import type { ArchiveIndex, DailyIssue } from "./types";

export const sampleIssue = issueJson as DailyIssue;
export const sampleArchive = archiveJson as ArchiveIndex;
