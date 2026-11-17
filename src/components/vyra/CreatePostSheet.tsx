import { useEffect, useRef, useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { GlassSheet } from "@/components/glass/GlassModal";
import { GlassButton } from "@/components/glass/GlassButton";
import { glassToast } from "@/components/glass/GlassToast";
import { useUi } from "@/lib/ui-store";
import { isValidMedia, MAX_FILES, useCreatePost, useModalities } from "@/lib/social";
import { cn } from "@/lib/utils";

const MAX = 500;
type Preview = { file: File; url: string };

export function CreatePostSheet() {
  const { t } = useTranslation();
  const { createOpen, setCreateOpen } = useUi();
  const { data: modalityItems = [] } = useModalities();
  const createPost = useCreatePost();
  const [text, setText] = useState("");
  const [mod, setMod] = useState("f1");
  const [files, setFiles] = useState<Preview[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const previews = useRef<Preview[]>([]);
  previews.current = files;
  useEffect(() => () => previews.current.forEach((f) => URL.revokeObjectURL(f.url)), []);

  const add = (list: FileList | null) => {
    if (!list) return;
    const selected = Array.from(list);
    const valid = selected.filter(isValidMedia).slice(0, Math.max(0, MAX_FILES - files.length));
    if (valid.length < selected.length) glassToast(t("create.invalid"));
    setFiles((current) => [...current, ...valid.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
  };
  const remove = (index: number) => setFiles((current) => {
    const item = current[index];
    if (item) URL.revokeObjectURL(item.url);
    return current.filter((_, i) => i !== index);
  });
  const close = () => {
    if (createPost.isPending) return;
    files.forEach((f) => URL.revokeObjectURL(f.url));
    setCreateOpen(false);
    setText("");
    setFiles([]);
    setProgress(null);
  };
  const publish = async () => {
    try {
      await createPost.mutateAsync({
        body: text,
        modality: mod || null,
        files: files.map((f) => f.file),
        onProgress: (done, total) => setProgress(total ? { done, total } : null),
      });
      glassToast(t("create.published"));
      files.forEach((f) => URL.revokeObjectURL(f.url));
      setCreateOpen(false);
      setText("");
      setFiles([]);
      setProgress(null);
    } catch (error) {
      glassToast(error instanceof Error ? error.message : t("create.failed"));
    }
  };

  return (
    <GlassSheet open={createOpen} onOpenChange={(open) => (open ? setCreateOpen(true) : close())} title={t("create.title")}>
      <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, MAX))} placeholder={t("create.placeholder")} rows={4} autoFocus maxLength={MAX}
        className="w-full resize-none rounded-2xl bg-muted/60 p-4 text-[16px] outline-none placeholder:text-muted-foreground" />
      <div className="mt-1 text-right text-xs text-muted-foreground tabular-nums">{text.length}/{MAX}</div>
      {files.length > 0 && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          {files.map((f, i) => (
            <div key={f.url} className="relative overflow-hidden rounded-2xl bg-muted">
              {f.file.type.startsWith("video") ? <video src={f.url} className="aspect-square w-full object-cover" muted /> : <img src={f.url} alt="" className="aspect-square w-full object-cover" />}
              <button onClick={() => remove(i)} className="glass absolute right-2 top-2 grid size-8 place-items-center rounded-full" aria-label={t("create.removeMedia")}><X className="size-4" /></button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 mb-2 text-sm font-medium text-muted-foreground">{t("create.modality")}</p>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" data-no-swipe>
        {modalityItems.map((m) => (
          <button key={m.slug} onClick={() => setMod(m.slug)} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors", mod === m.slug ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-accent")}>{m.short}</button>
        ))}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      {progress && <p className="mt-3 text-sm text-muted-foreground" role="status">{t("create.uploading", { done: progress.done, total: progress.total })}</p>}
      <div className="mt-5 flex items-center justify-between gap-2">
        <GlassButton size="icon" disabled={createPost.isPending || files.length >= MAX_FILES} onClick={() => input.current?.click()} aria-label={t("create.media")}><ImagePlus className="size-5" /></GlassButton>
        <div className="flex gap-2">
          <GlassButton variant="ghost" disabled={createPost.isPending} onClick={close}>{t("create.cancel")}</GlassButton>
          <GlassButton variant="primary" disabled={createPost.isPending || (!text.trim() && !files.length)} onClick={() => void publish()}>
            {createPost.isPending && <LoaderCircle className="size-4 animate-spin" />}{t("create.publish")}
          </GlassButton>
        </div>
      </div>
    </GlassSheet>
  );
}
