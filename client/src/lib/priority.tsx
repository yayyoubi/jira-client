import { DEFAULT_COLUMN_ICON_NAMES, DEFAULT_COLUMNS } from "#/constants/column-icons";
import {
  ChevronDown,
  ChevronsUp,
  ChevronUp,
  CircleAlert,
  Minus,
} from "lucide-react";

export function getPriorityIcon(priority: string) {
  switch (priority) {
    case "urgent":
      return (
        <CircleAlert className="h-[12px] w-[12px] text-destructive-foreground" />
      );
    case "high":
      return (
        <ChevronsUp className="h-[12px] w-[12px] text-warning-foreground" />
      );
    case "medium":
      return (
        <ChevronUp className="h-[12px] w-[12px] text-warning-foreground/80" />
      );
    case "low":
      return (
        <ChevronDown className="h-[12px] w-[12px] text-info-foreground/85" />
      );
    case "no-priority":
      return <Minus className="h-[12px] w-[12px] text-muted-foreground" />;
    default:
      return <Minus className="h-[12px] w-[12px] text-muted-foreground" />;
  }
}

export function getStatusLabel(status: string) {
  return (
    DEFAULT_COLUMNS.find((column) => column.id === status)?.name ??
    toDisplayCase(status)
  );
}


export function getStatusDisplayLabel(status: string, columnName?: string) {
  const defaultName = DEFAULT_COLUMNS.find(
    (column) => column.id === status,
  )?.name;

  if (columnName) {
    if (defaultName && columnName === defaultName) {
      return getStatusLabel(status);
    }

    return columnName;
  }

  return getStatusLabel(status);
}


export function getPriorityLabel(priority: string) {
  return toDisplayCase(priority);
}

function toDisplayCase(value: string) {
  return value
    .replace(/[-_]/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}