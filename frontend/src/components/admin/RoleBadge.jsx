import { Badge } from 'components/ui';
import { USER_ROLES } from 'data/accountStatuses';

/** Account role as a badge: label + icon (never color alone). */
export function RoleBadge({ role, size = 'sm', className }) {
  const meta = USER_ROLES[role];
  if (!meta) return <Badge size={size}>{role}</Badge>;
  const { label, variant, Icon } = meta;
  return (
    <Badge variant={variant} size={size} className={className}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}
