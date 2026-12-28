import { useMutation } from '@tanstack/react-query'
import { Outlet } from 'react-router'
import { getProblem } from '../../../shared/api/errors'
import { FormError } from '../../../shared/components/FormError'
import { LoadError } from '../../../shared/components/LoadError'
import { PrimaryButton } from '../../../shared/components/PrimaryButton'
import { becomeSeller, resendConfirmation } from '../api/authApi'
import { useMe } from '../api/useMe'
import { AuthCard } from './AuthCard'

// Wraps the seller pages and shows the next missing step: confirm the email, become a seller, and
// then the page itself. Must be inside RequireLogin, because it needs a profile.
export function SellerOnly() {
  const { data: me, isPending, isFetching, refetch } = useMe()

  if (isPending) {
    return <p className="text-slate-400">Yükleniyor...</p>
  }

  if (!me) {
    return <LoadError text="Hesap bilgilerin yüklenemedi." isRetrying={isFetching} onRetry={() => refetch()} />
  }

  if (me.roles.includes('Seller')) {
    return <Outlet />
  }

  return me.emailConfirmed ? <BecomeSellerCard /> : <ConfirmEmailFirstCard email={me.email} />
}

function BecomeSellerCard() {
  // useMutation is useQuery's counterpart for changes: it runs on mutate(), not by itself, and
  // keeps track of "running" and "failed" for us.
  const { mutate, isPending, error } = useMutation({ mutationFn: becomeSeller })

  return (
    <AuthCard title="Satıcı ol">
      <p className="mb-6 text-slate-300">
        İlan verebilmek için hesabını satıcı hesabına çevir. Teklif vermeye de devam edebilirsin.
      </p>
      <div className="space-y-4">
        <FormError message={error ? (getProblem(error)?.detail ?? 'Bir sorun oluştu. Lütfen tekrar dene.') : undefined} />
        <PrimaryButton isBusy={isPending} onClick={() => mutate()}>
          Satıcı ol
        </PrimaryButton>
      </div>
    </AuthCard>
  )
}

function ConfirmEmailFirstCard({ email }: { email: string }) {
  const { mutate, isPending, isSuccess, isError } = useMutation({ mutationFn: resendConfirmation })

  return (
    <AuthCard title="Önce e-postanı doğrula">
      {/* No "check again" button needed: coming back to this tab refreshes the profile (see useMe). */}
      <p className="mb-6 text-slate-300 wrap-break-word">
        İlan verebilmek için <strong>{email}</strong> adresini doğrulaman gerekiyor. Sana gönderdiğimiz bağlantıya
        tıkla, sonra bu sayfaya dön.
      </p>
      {isSuccess ? (
        <p>Yeni bağlantıyı gönderdik. Gelen kutunu kontrol et.</p>
      ) : (
        <div className="space-y-4">
          <FormError message={isError ? 'E-posta gönderilemedi. Lütfen tekrar dene.' : undefined} />
          <PrimaryButton isBusy={isPending} onClick={() => mutate({ email })}>
            Bağlantıyı tekrar gönder
          </PrimaryButton>
        </div>
      )}
    </AuthCard>
  )
}
