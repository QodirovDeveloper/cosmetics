import Hls from 'hls.js/light'
import { useEffect, useRef } from 'react'

/* Product videos are HLS streams (360p + 720p) from the backend. Safari/iOS (and browsers with built-in HLS) play
   the .m3u8 themselves; the others use hls.js, which reads the stream with fetch — so the backend's /media must
   allow the Mini App's address (CORS). In development the stream goes through the dev server's proxy. */
const viaProxy = (url: string) => (import.meta.env.DEV ? url.replace(/^https?:\/\/[^/]+/, '') : url)

export default function VideoPlayer({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    const url = viaProxy(src)
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url
      return
    }
    if (!Hls.isSupported()) return
    const hls = new Hls()
    hls.loadSource(url)
    hls.attachMedia(video)
    return () => hls.destroy()
  }, [src])

  return <video ref={ref} poster={poster} controls autoPlay playsInline className="size-full bg-black object-contain" />
}
