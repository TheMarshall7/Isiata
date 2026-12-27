interface TypeWriterProps {
  text: string
  className?: string
  /** Kept so existing headings need no change. Headings now show at once. */
  speed?: number
  delay?: number
}

/** A heading line. It used to type itself in, which left pages looking empty while they loaded. */
export function TypeWriter({ text, className = '' }: TypeWriterProps) {
  return (
    <span className={`${className} block w-full max-w-full min-w-0 whitespace-normal [word-break:keep-all] [overflow-wrap:normal]`}>
      {text}
    </span>
  )
}
