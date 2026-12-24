import { OutlineStamp } from '@/components/stops/OutlineStamp';

/** The seal of a finished podcast episode: a microphone. Drawn in the current colour. */
export function PodcastStamp({ size }: { size: number }) {
  return (
    <OutlineStamp size={size} rotate={5}>
      <rect x="8" y="8" width="84" height="84" rx="24" strokeWidth="4" />
      <rect x="15" y="15" width="70" height="70" rx="18" strokeWidth="1.5" />
      <rect x="41" y="25" width="18" height="30" rx="9" fill="currentColor" stroke="none" />
      <path d="M33 46a17 17 0 0 0 34 0M50 63v11M40 74h20" strokeWidth="4" />
    </OutlineStamp>
  );
}
