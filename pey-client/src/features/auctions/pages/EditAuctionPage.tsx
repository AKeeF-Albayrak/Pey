import { Link, useNavigate, useParams } from 'react-router'
import { isNotFound } from '../../../shared/api/errors'
import { LoadError } from '../../../shared/components/LoadError'
import { Message } from '../../../shared/components/Message'
import { toDateTimeInput } from '../../../shared/lib/dateInput'
import { useAuthStore } from '../../../stores/authStore'
import type { AuctionDetail } from '../api/types'
import { updateAuction } from '../api/updateAuction'
import { useAuction } from '../api/useAuction'
import { useCategories } from '../api/useCategories'
import { canEdit } from '../auctionStatus'
import { AuctionForm } from '../components/AuctionForm'
import type { CreateAuctionInput, CreateAuctionValues } from '../schemas'

export function EditAuctionPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const userId = useAuthStore((state) => state.session?.userId)
  const { isPending: isLoadingCategories } = useCategories()
  const { data: auction, error, isFetching, isFetchedAfterMount, refetch } = useAuction(id!)

  // Other pages may show the cached auction while the new one loads, but a form can't: it reads its
  // values once, and saving would then write the old values back. It needs the categories as well: a
  // <select> can't select an option that isn't there yet.
  if (!isFetchedAfterMount || isLoadingCategories) {
    return <p className="text-slate-400">Yükleniyor...</p>
  }

  // Someone else's auction gives the same message as a missing one, like in the API.
  if (isNotFound(error) || (auction && auction.sellerId !== userId)) {
    return (
      <Message text="Bu ilan bulunamadı.">
        <Link to="/me/auctions" className="text-cyan-400 hover:underline">
          İlanlarıma dön
        </Link>
      </Message>
    )
  }

  if (!auction) {
    return <LoadError text="İlan yüklenemedi." isRetrying={isFetching} onRetry={() => refetch()} />
  }

  if (!canEdit(auction.status)) {
    return (
      <Message text="Başlamış veya bitmiş bir ilan düzenlenemez.">
        <Link to={`/auctions/${auction.id}`} className="text-cyan-400 hover:underline">
          İlana dön
        </Link>
      </Message>
    )
  }

  async function save(values: CreateAuctionValues) {
    await updateAuction(id!, values)
    await navigate(`/auctions/${id}`, { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold">İlanı düzenle</h1>
      <AuctionForm defaultValues={toFormValues(auction)} submitLabel="Kaydet" onSave={save} />
    </div>
  )
}

// The opposite of what the schema does: numbers and dates back to the text the inputs hold.
function toFormValues(auction: AuctionDetail): CreateAuctionInput {
  return {
    title: auction.title,
    categoryId: auction.categoryId,
    description: auction.description,
    startingPrice: toAmountInput(auction.startingPrice),
    minIncrement: toAmountInput(auction.minIncrement),
    buyNowPrice: auction.buyNowPrice === null ? '' : toAmountInput(auction.buyNowPrice),
    startsAt: toDateTimeInput(new Date(auction.startsAt)),
    endsAt: toDateTimeInput(new Date(auction.endsAt)),
  }
}

// 1250.5 -> "1250,5". Not formatPrice: "₺1.250,50" is for reading, the form wouldn't accept it.
function toAmountInput(amount: number) {
  return String(amount).replace('.', ',')
}
