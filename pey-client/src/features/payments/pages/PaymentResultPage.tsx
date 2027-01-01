import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { LoadError } from '../../../shared/components/LoadError'
import { Message } from '../../../shared/components/Message'
import { ResultCard } from '../../../shared/components/ResultCard'
import { buttonStyles } from '../../../shared/lib/buttonStyles'
import { formatPrice } from '../../../shared/lib/format'
import { usePayments } from '../api/usePayments'

// iyzico sends the buyer here. Whether the payment worked is read from our API and never from the
// address: anyone could type "?success=true".
// TODO (phase 4): while the status is Pending, ask again every few seconds (refetchInterval).
export function PaymentResultPage() {
  const { id } = useParams()
  const { data: payments, isPending, isFetching, refetch } = usePayments()
  const payment = payments?.find((item) => item.id === id)

  const backLink = (
    <Link to="/me/payments" className={`mt-5 w-full ${buttonStyles.dark}`}>
      Ödemelerime dön
    </Link>
  )

  if (!isPending && !payments) {
    return <LoadError text="Ödeme bilgisi yüklenemedi." isRetrying={isFetching} onRetry={() => refetch()} />
  }

  if (payments && !payment) {
    return <Message text="Bu ödeme bulunamadı.">{backLink}</Message>
  }

  switch (payment?.status) {
    case 'Paid':
    case 'Refunded':
      return (
        <ResultCard icon={CircleCheck} tone="success" title="Ödemen alındı">
          <p className="text-slate-400">
            <strong className="text-slate-100">{payment.title}</strong> için {formatPrice(payment.amount)} ödedin. Satıcıya
            haber verdik.
          </p>
          {backLink}
        </ResultCard>
      )
    case 'Failed':
    case 'Expired':
      return (
        <ResultCard icon={CircleX} tone="danger" title="Ödeme tamamlanamadı">
          <p className="text-slate-400">
            {payment.status === 'Expired'
              ? '48 saatlik ödeme süresi doldu.'
              : 'Bankan işlemi onaylamadı. Kartını kontrol edip tekrar deneyebilirsin.'}
          </p>
          {backLink}
        </ResultCard>
      )
    default:
      return (
        <ResultCard icon={LoaderCircle} tone="neutral" isSpinning title="Ödemen kontrol ediliyor">
          <p className="text-slate-400">
            iyzico üzerinden işlem doğrulaması bekleniyor. Bu işlem birkaç saniye sürebilir, lütfen sayfayı kapatma.
          </p>
          {backLink}
        </ResultCard>
      )
  }
}
