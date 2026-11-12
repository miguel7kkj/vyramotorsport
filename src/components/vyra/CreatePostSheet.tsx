import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { GlassSheet } from "@/components/glass/GlassModal";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { modalities } from "@/data/demo";
import { useDemo } from "@/lib/demo-store";
import { cn } from "@/lib/utils";

const MAX = 500;
const fileSchema = z.instanceof(File).refine((f) => /^(image|video)\//.test(f.type) && f.size <= 50 * 1024 * 1024);

export function CreatePostSheet() {
  const { t } = useTranslation();
  const { createOpen, setCreateOpen } = useDemo();
  const [text, setText] = useState("");
  const [mod, setMod] = useState("f1");
  const [files, setFiles] = useState<{ url: string; type: string }[]>([]);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);

  const add = (list: FileList | null) => {
    if (!list) return;
    const ok = Array.from(list).filter((f) => fileSchema.safeParse(f).success);
    if (ok.length < list.length) glassToast(t("create.invalid"));
    setFiles((p) => [...p, ...ok.map((f) => ({ url: URL.createObjectURL(f), type: f.type }))].slice(0, 4));
  };
  const close = () => { setCreateOpen(false); setText(""); setFiles([]); };

  return (
    <GlassSheet open={createOpen} onOpenChange={(o) => (o ? setCreateOpen(true) : close())} title={t("create.title")}>
      <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, MAX))} placeholder={t("create.placeholder")} rows={4} autoFocus
        className="w-full resize-none rounded-2xl bg-muted/60 p-4 text-[16px] outline-none placeholder:text-muted-foreground" />
      <div className="mt-1 text-right text-xs text-muted-foreground tabular-nums">{text.length}/{MAX}</div>
      {files.length > 0 && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {files.map((f, i) => (
            <div key={f.url} className="relative overflow-hidden rounded-2xl bg-muted">
              {f.type.startsWith("video") ? <video src={f.url} className="aspect-square w-full object-cover" muted /> : <img src={f.url} alt="" className="aspect-square w-full object-cover" />}
              <button onClick={() => setFiles((p) => p.filter((_, j) => j !== i))} className="glass absolute right-2 top-2 grid size-8 place-items-center rounded-full" aria-label="remover"><X className="size-4" /></button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 mb-2 text-sm font-medium text-muted-foreground">{t("create.modality")}</p>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" data-no-swipe>
        {modalities.map((m) => (
          <button key={m.slug} onClick={() => setMod(m.slug)} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors", mod === m.slug ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-accent")}>{m.short}</button>
        ))}
      </div>
      <input ref={input} type="file" accept="image/*,video/*" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      <div className="mt-5 flex items-center justify-between gap-2">
        <GlassButton size="icon" onClick={() => input.current?.click()} aria-label={t("create.media")}><ImagePlus className="size-5" /></GlassButton>
        <div className="flex gap-2">
          <GlassButton variant="ghost" onClick={close}>{t("create.cancel")}</GlassButton>
          <GlassButton variant="primary" disabled={!text.trim() && !files.length} onClick={() => { glassToast(t("create.demoNote")); close(); }}>{t("create.publish")}</GlassButton>
        </div>
      </div>
    </GlassSheet>
  );
}
