interface SplitHeadingProps {
  as?: 'h1' | 'h2'
  size?: 'hero' | 'lg' | 'md' | 'sm'
  text: string
}

export function SplitHeading({
  as = 'h2',
  size = 'lg',
  text,
}: SplitHeadingProps) {
  const Tag = as
  const className = size === 'lg' ? 'hd' : `hd ${size}`
  const lines = text.replace(/\*/g, '').split('|')

  return (
    <Tag className={className}>
      {lines.map((line, idx) => (
        <span className="ln" key={idx}>
          <span style={{ ['--d' as string]: `${0.06 + idx * 0.12}s` }}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  )
}
