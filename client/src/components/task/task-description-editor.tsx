
type TaskDescriptionEditorProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
};

export default function TaskDescriptionEditor({
    value,
    onChange,
    placeholder,
}: TaskDescriptionEditorProps) {
    return (
        <textarea
            value={value}
            onChange={(event) => onChange?.(event.target.value)}
            placeholder={placeholder ?? "Add a description..."}
            rows={3}
            className=
            "min-h-20 w-full resize-y bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 min-h-44 px-0"

        />
    );
}
