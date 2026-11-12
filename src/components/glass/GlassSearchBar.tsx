import { Search, X } from "lucide-react";
export function GlassSearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="glass flex h-12 items-center gap-2 rounded-full px-4">
      <Search className="size-5 text-muted-foreground" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} maxLength={80}
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
      {value && <button onClick={() => onChange("")} aria-label="clear" className="grid size-7 place-items-center rounded-full bg-muted"><X className="size-4" /></button>}
    </label>
  );
}
