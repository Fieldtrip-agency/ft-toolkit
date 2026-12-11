"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { cn } from "../lib/utils";
import { Tooltip } from "./tooltip";

type TimelineMarkerTone = "destructive" | "warning" | "info" | "success";

export type TimelineMarker = {
  id: string;
  /** Position along the media in seconds. */
  at: number;
  /** Short description shown in the marker's tooltip and accessible name. */
  label: string;
  /** Severity colour for the embedded scrubber notch. */
  tone: TimelineMarkerTone;
};

const NOTCH_FILL: Record<TimelineMarkerTone, string> = {
  destructive: "bg-destructive",
  warning: "bg-warning",
  info: "bg-info",
  success: "bg-success",
};

const TONE_PRIORITY: Record<TimelineMarkerTone, number> = {
  destructive: 0,
  warning: 1,
  info: 2,
  success: 3,
};

const CLUSTER_THRESHOLD_PERCENT = 3.5;

type MarkerCluster = {
  percent: number;
  tone: TimelineMarkerTone;
  items: TimelineMarker[];
};

function clusterMarkers(markers: readonly TimelineMarker[], duration: number): MarkerCluster[] {
  const positioned = [...markers]
    .sort((a, b) => a.at - b.at)
    .map((marker) => ({
      marker,
      percent: Math.min(97, Math.max(3, (marker.at / duration) * 100)),
    }));

  const clusters: MarkerCluster[] = [];
  for (const { marker, percent } of positioned) {
    const previous = clusters[clusters.length - 1];
    if (previous && percent - previous.percent < CLUSTER_THRESHOLD_PERCENT) {
      previous.items.push(marker);
      if (TONE_PRIORITY[marker.tone] < TONE_PRIORITY[previous.tone]) {
        previous.tone = marker.tone;
      }
    } else {
      clusters.push({ percent, tone: marker.tone, items: [marker] });
    }
  }
  return clusters;
}

/** Formats seconds into `m:ss` (or `h:mm:ss` for hour-long media). */
function formatTimelineSeconds(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const remainder = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

type TimelineMarkersProps = Omit<ComponentProps<"div">, "onSelect"> & {
  /** Total media length in seconds. */
  duration: number;
  /** Current playback position in seconds. */
  currentTime?: number;
  /** Time-coded markers embedded as clean vertical notches along the track. */
  markers: readonly TimelineMarker[];
  /** Currently selected marker id. */
  activeId?: string;
  /** Called when the user clicks a marker notch. */
  onSelect?: (id: string) => void;
  /** Called when the user clicks anywhere along the track to seek. */
  onSeek?: (seconds: number) => void;
};

/** Clean thick scrubber track with subtle embedded vertical tick notches (no floating dots). */
function TimelineMarkers({
  duration,
  currentTime = 0,
  markers,
  activeId,
  onSelect,
  onSeek,
  className,
  ...props
}: TimelineMarkersProps) {
  if (duration <= 0) return null;

  const clusters = clusterMarkers(markers, duration);
  const progressPercent = Math.min(100, Math.max(0, (currentTime / duration) * 100));

  const handleTrackClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeek) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    onSeek(Math.round(ratio * duration));
  };

  return (
    <div
      data-slot="timeline-markers"
      className={cn("relative flex h-7 flex-1 items-center", onSeek && "cursor-pointer", className)}
      onClick={handleTrackClick}
      {...props}
    >
      <div aria-hidden className="relative h-2.5 w-full overflow-hidden rounded-full bg-track">
        <div
          className="h-full rounded-full bg-primary/25 transition-[width] duration-(--duration-fast) ease-out-expo"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {clusters.map((cluster) => {
        const primary = cluster.items[0];
        const isActive = cluster.items.some((item) => item.id === activeId);
        const timeText = formatTimelineSeconds(primary.at);
        const tooltipText =
          cluster.items.length === 1
            ? `${timeText} · ${primary.label}`
            : `${timeText} · ${cluster.items.length} moments (${primary.label})`;

        return (
          <Tooltip key={primary.id} content={tooltipText} side="top" sideOffset={8}>
            <button
              type="button"
              aria-label={tooltipText}
              aria-pressed={isActive}
              onClick={(event) => {
                event.stopPropagation();
                onSelect?.(primary.id);
              }}
              style={{ left: `${cluster.percent}%` }}
              className={cn(
                "group/notch absolute top-1/2 flex h-6 w-3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-sm outline-none",
                "focus-visible:focus-ring",
                isActive ? "z-20" : "z-10",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "rounded-full transition-[height,width,background-color] duration-(--duration-fast) ease-out-expo",
                  isActive
                    ? "h-4.5 w-1.5 bg-primary"
                    : cn("h-3 w-1 group-hover/notch:h-4 group-hover/notch:bg-primary", NOTCH_FILL[cluster.tone]),
                )}
              />
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}

const FRAME_ASPECT = {
  "9/16": "aspect-9/16 h-full max-w-full",
  "4/5": "aspect-4/5 h-full max-w-full",
  video: "aspect-video w-full max-h-full",
} as const;

type MediaTimelinePlayerProps = Omit<ComponentProps<"div">, "onSelect"> & {
  /** Video URL for real playback; falls back to poster preview with simulated playhead when omitted. */
  src?: string;
  /** Poster image shown behind the player frame. */
  poster?: string;
  /** Accessible description for the media preview. */
  alt?: string;
  /** Frame aspect ratio: `9/16` (default, vertical phone UGC), `4/5` portrait, or `video` 16:9. */
  aspect?: keyof typeof FRAME_ASPECT;
  /** Total media length in seconds. */
  duration: number;
  /** Controlled playhead position in seconds; updates whenever a finding is clicked. */
  currentTime: number;
  /** Called when the user scrubs or playback advances. */
  onSeek: (seconds: number) => void;
  /** Time-coded findings placed as clean embedded notches on the scrubber. */
  markers: readonly TimelineMarker[];
  /** Currently selected finding id highlighted on the timeline. */
  activeMarkerId?: string;
  /** Short quiet pill overlaid at the top of the frame ("0:17 · Banned claim"). */
  activeLabel?: string;
  /** Called when the user clicks a marker on the scrubber. */
  onSelectMarker?: (id: string) => void;
};

/** Studio-framed video review player built for vertical 9:16 phone assets by default, paired with
 * a clean scrubber bar with embedded tick notches instead of floating dots. */
function MediaTimelinePlayer({
  src,
  poster,
  alt = "",
  aspect = "9/16",
  duration,
  currentTime,
  onSeek,
  markers,
  activeMarkerId,
  activeLabel,
  onSelectMarker,
  className,
  ...props
}: MediaTimelinePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    if (Math.abs(video.currentTime - currentTime) > 0.5) {
      video.currentTime = currentTime;
    }
  }, [currentTime, src]);

  useEffect(() => {
    if (!playing || src || duration <= 0) return;
    const timer = window.setInterval(() => {
      onSeek(currentTime + 1 >= duration ? 0 : currentTime + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, src, duration, currentTime, onSeek]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (video && src) {
      if (video.paused) {
        void video.play();
        setPlaying(true);
      } else {
        video.pause();
        setPlaying(false);
      }
      return;
    }
    setPlaying((current) => !current);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) video.muted = !muted;
    setMuted((current) => !current);
  };

  return (
    <div
      data-slot="media-timeline-player"
      className={cn("flex h-full min-h-0 w-full flex-col items-center gap-3", className)}
      {...props}
    >
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        <div
          className={cn(
            "relative overflow-hidden rounded-2xl bg-foreground",
            FRAME_ASPECT[aspect],
          )}
        >
          {src ? (
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              muted={muted}
              playsInline
              onTimeUpdate={(event) => onSeek(Math.floor(event.currentTarget.currentTime))}
              onEnded={() => setPlaying(false)}
              className="size-full object-cover"
            />
          ) : poster ? (
            <img src={poster} alt={alt} className="size-full object-cover" />
          ) : null}

          {activeLabel ? (
            <div className="pointer-events-none absolute inset-x-3 top-3 flex justify-start">
              <span className="max-w-full truncate rounded-full bg-black/60 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm">
                {activeLabel}
              </span>
            </div>
          ) : null}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-linear-to-t from-black/60 via-black/15 to-transparent px-3.5 pt-10 pb-3.5">
            <button
              type="button"
              aria-label={playing ? "Pause preview" : "Play preview"}
              onClick={togglePlay}
              className="pointer-events-auto inline-flex size-10 items-center justify-center rounded-full bg-card text-foreground outline-none transition-colors duration-(--duration-fast) ease-out-expo hover:bg-primary hover:text-primary-foreground focus-visible:focus-ring"
            >
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>

            <span className="rounded-full bg-black/55 px-2.5 py-1 font-mono text-sm tabular-nums text-white backdrop-blur-sm">
              {formatTimelineSeconds(currentTime)} / {formatTimelineSeconds(duration)}
            </span>

            <button
              type="button"
              aria-label={muted ? "Unmute" : "Mute"}
              onClick={toggleMute}
              className="pointer-events-auto inline-flex size-10 items-center justify-center rounded-full bg-black/45 text-white outline-none backdrop-blur-sm transition-colors duration-(--duration-fast) ease-out-expo hover:bg-primary focus-visible:focus-ring"
            >
              {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="surface-card flex w-full max-w-sm shrink-0 items-center gap-3 rounded-full px-4 py-2">
        <span className="font-mono text-sm tabular-nums text-foreground">
          {formatTimelineSeconds(currentTime)}
        </span>
        <TimelineMarkers
          duration={duration}
          currentTime={currentTime}
          markers={markers}
          activeId={activeMarkerId}
          onSelect={onSelectMarker}
          onSeek={onSeek}
        />
        <span className="font-mono text-sm tabular-nums text-muted-foreground">
          {formatTimelineSeconds(duration)}
        </span>
      </div>
    </div>
  );
}

export { formatTimelineSeconds, MediaTimelinePlayer, TimelineMarkers };
export type { TimelineMarkerTone };
