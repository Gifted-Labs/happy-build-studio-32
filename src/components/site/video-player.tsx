import type { Ref } from "react";
import { resolveImage, type Video } from "../../lib/media";

type VideoPlayerProps = {
  video: Video;
  className?: string;
  ref?: Ref<HTMLVideoElement>;
};

/**
 * A native player held to the video's own aspect ratio, so portrait footage stays
 * portrait and nothing is cropped or letterboxed by the layout around it.
 *
 * `preload="none"` keeps a page of videos as light as a page of photographs: only
 * the poster loads until someone presses play, and the faststart MP4s then begin
 * playing before they have finished downloading.
 */
export function VideoPlayer({ video, className = "", ref }: VideoPlayerProps) {
  return (
    <video
      ref={ref}
      controls
      preload="none"
      playsInline
      poster={resolveImage(video.poster)}
      width={video.width}
      height={video.height}
      aria-label={video.title}
      className={`block h-auto w-full bg-black ${className}`}
      style={{ aspectRatio: `${video.width} / ${video.height}` }}
    >
      <source src={resolveImage(video.src)} type="video/mp4" />
    </video>
  );
}
