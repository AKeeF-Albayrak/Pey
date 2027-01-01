import { CreditCard, Download } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Badge } from '../../../shared/components/Badge'
import type { BadgeTone } from '../../../shared/components/Badge'
import { ListSkeleton } from '../../../shared/components/ListSkeleton'
import { LoadError } from '../../../shared/components/LoadError'
import { Message } from '../../../shared/components/Message'
import { TableList, TableRow } from '../../../shared/components/TableList'
import { Thumbnail } from '../../../shared/components/Thumbnail'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { formatDateTime, formatPrice, formatRemaining } from '../../../shared/lib/format'
import { useNow } from '../../../shared/lib/useNow'
import type { Payment, PaymentStatus } from '../api/types'
import { usePayments } from '../api/usePayments'

const COLUMNS = 'lg:grid-cols-[11rem_minmax(0,1fr)_9rem_8rem_10rem]'

const statuses: Record<PaymentStatus, { label: string; tone: BadgeTone }> = {
  Pending: { label: 'Ödeme bekliyor', tone: 'warning' },
  Paid: { label: 'Ödendi', tone: 'success' },
  Failed: { label: 'Başarısız', tone: 'danger' },
  Expired: { label: 'Süresi doldu', tone: 'warning' },
  Refunded: { label: 'İade edildi', tone: 'info' },
}

export function PaymentsPage() {
  const { data: payments, isPending, isFetching, refetch } = usePayments()

  return (
    <>
      <h1 className="text-2xl font-bold">Ödemelerim</h1>
      <p className="mt-1 mb-6 text-slate-400">
        Kazandığın açık artırmaların ödemelerini tamamla ve geçmiş faturalarını indir. Ödemeler iyzico güvencesiyle
        alınır.
      </p>

      {isPending ? (
        <ListSkeleton />
      ) : !payments ? (
        <LoadError text="Ödemelerin yüklenemedi." isRetrying={isFetching} onRetry={() => refetch()} />
      ) : payments.length === 0 ? (
        <Message text="Henüz ödemen yok. Bir açık artırma kazandığında burada görünür." />
      ) : (
        <PaymentLists
          waiting={payments.filter((payment) => payment.status === 'Pending')}
          finished={payments.filter((payment) => payment.status !== 'Pending')}
        />
      )}
    </>
  )
}

function PaymentLists({ waiting, finished }: { waiting: Payment[]; finished: Payment[] }) {
  const [isNoticeShown, setIsNoticeShown] = useState(false)

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-lg font-semibold">Bekleyen ödemeler ({waiting.length})</h2>
          <p className="text-sm text-slate-400">Kazanılan ilanlar 48 saat içinde ödenmelidir.</p>
        </div>
        {waiting.length === 0 ? (
          <p className="text-slate-400">Bekleyen ödemen yok.</p>
        ) : (
          <ul className="space-y-3">
            {waiting.map((payment) => (
              <WaitingPayment key={payment.id} payment={payment} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Ödeme geçmişi</h2>
        {finished.length === 0 ? (
          <p className="text-slate-400">Geçmiş ödemen yok.</p>
        ) : (
          <TableList columns={COLUMNS} headings={['Tarih', 'İlan', 'Tutar', 'Durum', 'Fatura']}>
            {finished.map((payment) => (
              <TableRow key={payment.id} columns={COLUMNS}>
                <span className="text-sm text-slate-400 tabular-nums">{formatDateTime(payment.createdAt)}</span>
                {/* order: on a phone the badge stands next to the date and the title gets its own line. */}
                <span className="font-semibold wrap-break-word max-lg:order-1 max-lg:col-span-2">{payment.title}</span>
                <span className="font-semibold tabular-nums max-lg:order-2">{formatPrice(payment.amount)}</span>
                <span className="max-lg:text-right">
                  <Badge tone={statuses[payment.status].tone}>{statuses[payment.status].label}</Badge>
                </span>
                <div className="flex justify-end text-sm max-lg:order-3">
                  {/* A refunded payment was paid once, so it has an invoice too. */}
                  {payment.status === 'Paid' || payment.status === 'Refunded' ? (
                    // TODO (phase 4): download the PDF.
                    <button type="button" onClick={() => setIsNoticeShown(true)} className={buttonStyles.dark}>
                      <Download className="size-4" /> Fatura indir
                    </button>
                  ) : (
                    <span className="text-slate-400 max-lg:hidden">–</span>
                  )}
                </div>
              </TableRow>
            ))}
          </TableList>
        )}
        {isNoticeShown && (
          <p role="alert" className="mt-3 text-sm text-warning">
            Fatura indirme henüz açılmadı.
          </p>
        )}
      </section>
    </div>
  )
}

function WaitingPayment({ payment }: { payment: Payment }) {
  const remaining = new Date(payment.dueAt).getTime() - useNow()

  return (
    <li className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-xl border border-warning/60 bg-panel p-4">
      <div className="flex min-w-60 flex-1 items-center gap-4">
        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg">
          <Thumbnail url={payment.imageUrl} />
        </div>
        <div className="min-w-0">
          <Badge tone={statuses.Pending.tone}>{statuses.Pending.label}</Badge>
          <p className="mt-1 font-semibold wrap-break-word">{payment.title}</p>
          <p className="text-sm text-slate-400 max-sm:hidden">iyzico güvenli ödeme sayfasına yönlendirilirsin.</p>
        </div>
      </div>
      <div className="flex justify-between gap-8 max-sm:w-full">
        <div className="sm:text-right">
          <p className="text-sm text-slate-400">Tutar</p>
          <p className="text-lg font-bold tabular-nums">{formatPrice(payment.amount)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-slate-400">Kalan süre</p>
          <p className="text-lg font-bold text-warning tabular-nums">{formatRemaining(remaining)}</p>
        </div>
      </div>
      {/* TODO (phase 4): start the payment and go to iyzico, which sends the buyer back to this page. */}
      <Link to={`/payments/${payment.id}/result`} className={`max-sm:w-full ${buttonStyles.primary}`}>
        <CreditCard className="size-4" /> Şimdi öde
      </Link>
    </li>
  )
}
