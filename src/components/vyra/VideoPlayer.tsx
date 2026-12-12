import { useRef, useState } from "react";
import { Maximize2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

export function formatVideoTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function VideoPlayer({ src, label, compact }: { src: string; label: string; compact?: boolean }) {
  const { t } = useTranslation();
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const toggle = async () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) await element.play(); else element.pause();
  };
  const seek = (value: number) => {
    if (!video.current) return;
    video.current.currentTime = value;
    setCurrent(value);
  };
  return <div ref={frame} className="group relative overflow-hidden bg-muted" data-no-swipe>
    <video ref={video} src={src} playsInline preload="metadata" aria-label={label} className={cn("w-full cursor-pointer object-contain", compact ? "aspect-square" : "max-h-[70vh]")}
      onClick={() => void toggle()} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
      onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} onDurationChange={(event) => setDuration(event.currentTarget.duration)}
      onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)} />
    <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-full border border-border bg-background/90 px-2 py-1.5 text-foreground shadow-lg backdrop-blur-md">
      <button type="button" className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-accent" aria-label={playing ? t("player.pause") : t("player.play")} onClick={() => void toggle()}>{playing ? <Pause className="size-4" /> : <Play className="size-4" />}</button>
      <button type="button" className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-accent" aria-label={muted ? t("player.unmute") : t("player.mute")} onClick={() => { if (video.current) video.current.muted = !muted; setMuted(!muted); }}>{muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}</button>
      <span className="shrink-0 text-[11px] tabular-nums">{formatVideoTime(current)}</span>
      <input className="h-1.5 min-w-0 flex-1 cursor-pointer accent-primary" type="range" min={0} max={duration || 0} step={0.05} value={Math.min(current, duration || 0)} disabled={!duration} aria-label={t("player.progress")} onChange={(event) => seek(Number(event.target.value))} />
      <span className="hidden shrink-0 text-[11px] tabular-nums sm:inline">{formatVideoTime(duration)}</span>
      <button type="button" className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-accent" aria-label={t("player.fullscreen")} onClick={() => { if (frame.current?.requestFullscreen) void frame.current.requestFullscreen(); else if (video.current?.requestFullscreen) void video.current.requestFullscreen(); }}><Maximize2 className="size-4" /></button>
    </div>
  </div>;
}
