import { useEffect } from "react";

import { cn } from "@/lib/cn";

type CommentEditorProps = {
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  contentClassName?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  onAttachActionChange?: (attach: (() => void) | null) => void;
};

export default function CommentEditor({
  value,
  onChange,
  placeholder = "Leave a comment...",
  className,
  contentClassName,
  autoFocus = false,
  disabled = false,
  readOnly = false,
  onAttachActionChange,
}: CommentEditorProps) {
  useEffect(() => {
    onAttachActionChange?.(null);
  }, [onAttachActionChange]);

  if (readOnly) {
    return (
      <p
        className={cn(
          "whitespace-pre-wrap break-words px-3 py-2 text-sm text-foreground",
          className,
          contentClassName,
        )}
      >
        {value}
      </p>
    );
  }

  return (
    <textarea
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      placeholder={placeholder}
      autoFocus={autoFocus}
      disabled={disabled}
      rows={3}
      className={cn(
        "min-h-20 w-full resize-y bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
        className,
        contentClassName,
      )}
    />
  );
}
