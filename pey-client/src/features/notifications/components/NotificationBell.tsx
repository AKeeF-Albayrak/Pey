import { Bell } from 'lucide-react'
import { Link } from 'react-router'
import { HeaderPopover } from '../../../shared/components/HeaderPopover'
import { formatTimeAgo } from '../../../shared/lib/format'
import { useNotifications } from '../api/useNotifications'

export function NotificationBell() {
  const { data: notifications = [] } = useNotifications()

  return (
    <HeaderPopover
      label={`Bildirimler (${notifications.length})`}
      button={
        <>
          <Bell className="size-5" />
          {notifications.length > 0 && (
            <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-page">
              {notifications.length}
            </span>
          )}
        </>
      }
    >
      {notifications.length === 0 && <p className="p-3 text-slate-400">Yeni bildirimin yok.</p>}
      {notifications.map((notification) => (
        <Link key={notification.id} to={notification.link} className="block rounded-lg px-3 py-2 hover:bg-line">
          {notification.text}
          <span className="block text-xs text-slate-400">{formatTimeAgo(notification.createdAt)}</span>
        </Link>
      ))}
    </HeaderPopover>
  )
}
