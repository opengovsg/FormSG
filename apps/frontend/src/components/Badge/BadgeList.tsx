import { Badge } from './Badge'

export const BadgeList = ({ labels }: { labels?: string[] }) => (
  <>
    {labels?.map((label) => (
      <Badge
        key={label}
        variant="subtle"
        colorScheme="secondary"
        flexShrink={0}
      >
        {label}
      </Badge>
    ))}
  </>
)
