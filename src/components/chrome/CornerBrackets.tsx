import React from 'react'

export interface CornerBracketsProps {
  size?: number
  color?: string
}

export const CornerBrackets: React.FC<CornerBracketsProps> = ({
  size = 14,
  color = 'var(--border-strong)',
}) => {
  const style = { width: `${size}px`, height: `${size}px`, borderColor: color }
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 border-t border-l"
        style={style}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 border-t border-r"
        style={style}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 border-b border-l"
        style={style}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 border-r border-b"
        style={style}
      />
    </>
  )
}
