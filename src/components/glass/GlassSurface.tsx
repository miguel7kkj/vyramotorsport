import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

type GlassSurfaceProps = {
  children?: ReactNode;
  className?: string;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  saturation?: number;
  style?: CSSProperties;
};

/** Liquid Glass surface; respects the global glass on/off and strength settings via CSS variables. */
export function GlassSurface({ children, className, width, height, borderRadius = 24, borderWidth = 0.07, brightness = 50, opacity = 0.93, blur, saturation, style }: GlassSurfaceProps) {
  return (
    <div
      className={cn("glass-strong glass-sheen relative", className)}
      style={{
        width, height, borderRadius,
        borderWidth: `${Math.max(1, borderWidth * 14)}px`,
        ...(blur !== undefined ? { ["--surface-blur" as string]: `${blur}px` } : {}),
        ...(saturation !== undefined ? { ["--surface-saturation" as string]: String(saturation) } : {}),
        ["--surface-brightness" as string]: String(brightness / 50),
        ["--surface-opacity" as string]: String(opacity),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export default GlassSurface;
