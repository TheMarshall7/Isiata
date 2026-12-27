export const AUDIO_FAILED = 'This track did not load. Try again.'

/** Plays, and reports a real failure. Being paused while still loading is not one. */
export async function playAudio(el: HTMLAudioElement, onFail: () => void) {
  try {
    await el.play()
    return true
  } catch (error) {
    if ((error as DOMException).name !== 'AbortError') onFail()
    return false
  }
}
