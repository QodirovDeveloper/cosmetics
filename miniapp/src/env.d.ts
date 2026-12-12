interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_BOT?: string
}

/* hls.js ships no types for its light build (no subtitles, alternative audio or DRM — none needed here); its API
   is the full build's. */
declare module 'hls.js/light' {
  export { default } from 'hls.js'
}
