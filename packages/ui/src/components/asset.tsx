"use client";

import { Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { Slider as SliderPrimitive } from "radix-ui";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "../lib/utils";
import { FileName } from "./file-name";
import { IconButton } from "./icon-button";

const ASPECT_CLASS_NAME = {
  "9/16": "aspect-9/16",
  "4/5": "aspect-4/5",
  square: "aspect-square",
  video: "aspect-video",
} as const;

// Shown on hover or keyboard focus (not a click's focus, which would pin it while a video plays), and
// always on a touch screen, which has no hover.
const REVEAL_CLASS_NAME =
  "opacity-0 transition-opacity duration-(--duration-fast) group-hover/asset:opacity-100 group-has-focus-visible/asset:opacity-100 [@media(hover:none)]:opacity-100";

type AssetProps = Omit<ComponentProps<"figure">, "children"> & {
  /** The file's name, on a scrim at the top; a long one is cut before its format. */
  name: string;
  /** What can be done with the file, as AssetActions: two at most, the rest in a menu behind a third. */
  actions?: ReactNode;
  aspect?: keyof typeof ASPECT_CLASS_NAME;
  /** The file itself: an AssetVideo or an AssetImage. */
  children: ReactNode;
};

/** A file shown as itself, a video or an image, with its name and what can be done with it. */
function Asset({ name, actions, aspect = "9/16", className, children, ...props }: AssetProps) {
  return (
    <figure
      data-slot="asset"
      className={cn(
        "group/asset @container/asset relative isolate m-0 overflow-hidden rounded-lg bg-foreground text-white",
        ASPECT_CLASS_NAME[aspect],
        className,
      )}
      {...props}
    >
      {children}
      <figcaption className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-1 bg-linear-to-b from-black/55 via-black/20 via-60% to-transparent p-2 pb-8">
        <FileName
          name={name}
          className="pointer-events-auto h-7 flex-1 items-center px-1 text-xs font-medium @min-[15rem]/asset:text-sm"
        />
        {actions ? (
          // Out of the row until shown, so the name has the whole width at rest.
          <div className="pointer-events-auto hidden shrink-0 items-center gap-1 group-hover/asset:flex group-has-focus-visible/asset:flex [@media(hover:none)]:flex">
            {actions}
          </div>
        ) : null}
      </figcaption>
    </figure>
  );
}

/** One thing to do with an asset, as a round button on the media: Download, Rename, Remove. It
 * fills with ink on hover, Remove too: an icon button is never red. A download is a link: pass
 * `asChild` and an `<a href download>`. */
function AssetAction({ className, ...props }: ComponentProps<typeof IconButton>) {
  return (
    <IconButton
      data-slot="asset-action"
      variant="ghost"
      size="icon-xs"
      className={cn(
        "rounded-full bg-black/35 text-white backdrop-blur-sm hover:bg-foreground hover:text-white",
        className,
      )}
      {...props}
    />
  );
}

/** An image file, filling its Asset. */
function AssetImage({ alt = "", className, ...props }: ComponentProps<"img">) {
  return (
    <img
      data-slot="asset-image"
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("absolute inset-0 size-full object-cover", className)}
      {...props}
    />
  );
}

// A grid can hold more videos than a browser will decode at once (mobile Safari stops near 16), so a
// video loads only near the screen and gives its media back once scrolled well past.
function useNearViewport(elementRef: RefObject<HTMLElement | null>, enabled: boolean) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const element = elementRef.current;
    if (!element || !enabled) return;
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: "400px",
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [elementRef, enabled]);
  return near;
}

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

function useVideoFullscreen(videoRef: RefObject<HTMLVideoElement | null>) {
  const [fullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => setFullscreen(document.fullscreenElement === video);
    const begin = () => setFullscreen(true);
    const end = () => setFullscreen(false);
    document.addEventListener("fullscreenchange", sync);
    // iPhone Safari takes only a video element full screen, and reports it through WebKit's events.
    video.addEventListener("webkitbeginfullscreen", begin);
    video.addEventListener("webkitendfullscreen", end);
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      video.removeEventListener("webkitbeginfullscreen", begin);
      video.removeEventListener("webkitendfullscreen", end);
    };
  }, [videoRef]);
  return fullscreen;
}

function formatTime(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

type AssetVideoProps = Omit<ComponentProps<"video">, "src" | "controls" | "children"> & {
  src?: string | null;
};

/** A video file, filling its Asset, with controls sized for a tile: play, seek, time, sound and full
 * screen. Full screen hands over to the browser's own player for everything else. */
function AssetVideo({ src, className, onPlay, onPause, ...props }: AssetVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const near = useNearViewport(videoRef, Boolean(src));
  const fullscreen = useVideoFullscreen(videoRef);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const started = playing || currentTime > 0;
  const hasDuration = Number.isFinite(duration) && duration > 0;

  // `timeupdate` fires about four times a second: too coarse for a moving bar.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      setCurrentTime(videoRef.current?.currentTime ?? 0);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    const video = videoRef.current;
    if (!near && video?.currentSrc) video.load();
  }, [near]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) video.muted = !video.muted;
  };

  const seek = (time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = time;
    setCurrentTime(time);
  };

  const enterFullscreen = () => {
    const video: WebkitVideo | null = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) video.requestFullscreen().catch(() => video.webkitEnterFullscreen?.());
    else video.webkitEnterFullscreen?.();
  };

  return (
    <>
      <video
        ref={videoRef}
        data-slot="asset-video"
        src={near && src ? src : undefined}
        playsInline
        preload="metadata"
        controls={fullscreen}
        onPlay={(event) => {
          setPlaying(true);
          onPlay?.(event);
        }}
        onPause={(event) => {
          setPlaying(false);
          onPause?.(event);
        }}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onSeeked={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
        onEmptied={() => {
          setPlaying(false);
          setDuration(0);
          setCurrentTime(0);
        }}
        className={cn(
          "absolute inset-0 size-full",
          fullscreen ? "object-contain" : "object-cover",
          className,
        )}
        {...props}
      >
        <track kind="captions" />
      </video>
      <div
        data-slot="asset-controls"
        data-playing={playing || undefined}
        className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 bg-linear-to-t from-black/60 via-black/25 via-60% to-transparent px-2 pt-10 pb-2 transition-opacity duration-(--duration-fast) data-playing:opacity-0 data-playing:group-hover/asset:opacity-100 data-playing:group-has-focus-visible/asset:opacity-100 data-playing:[@media(hover:none)]:opacity-100"
      >
        {started && hasDuration ? (
          <SliderPrimitive.Root
            aria-label="Seek"
            min={0}
            max={duration}
            step={0.1}
            value={[currentTime]}
            onValueChange={([time]) => seek(time)}
            className="relative flex h-3 w-full touch-none items-center select-none"
          >
            <SliderPrimitive.Track className="relative h-1 grow overflow-hidden rounded-full bg-white/30">
              <SliderPrimitive.Range className="absolute h-full rounded-full bg-white" />
            </SliderPrimitive.Track>
            <SliderPrimitive.Thumb
              aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
              className="block size-3 rounded-full bg-white shadow-sm outline-none focus-visible:focus-ring"
            />
          </SliderPrimitive.Root>
        ) : null}
        <div className="flex items-center gap-1">
          <AssetAction
            label={playing ? "Pause" : "Play"}
            onClick={togglePlay}
            className="bg-white text-foreground"
          >
            {playing ? <Pause /> : <Play />}
          </AssetAction>
          {hasDuration ? (
            <span className="px-1 text-xs font-medium tabular-nums">
              {started
                ? `${formatTime(currentTime)} / ${formatTime(duration)}`
                : formatTime(duration)}
            </span>
          ) : null}
          <div className={cn("ms-auto flex items-center gap-1", REVEAL_CLASS_NAME)}>
            <AssetAction
              label={muted ? "Unmute" : "Mute"}
              onClick={toggleMute}
              className="@max-[12rem]/asset:hidden"
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </AssetAction>
            <AssetAction label="Full screen" onClick={enterFullscreen}>
              <Maximize />
            </AssetAction>
          </div>
        </div>
      </div>
    </>
  );
}

export { Asset, AssetAction, AssetImage, AssetVideo };
