import { useNavigate } from 'react-router'
import { toDateTimeInput } from '../../../shared/lib/dateInput'
import { createAuction } from '../api/createAuction'
import { AuctionForm } from '../components/AuctionForm'
import type { CreateAuctionInput, CreateAuctionValues } from '../schemas'

const ONE_DAY = 24 * 60 * 60 * 1000

export function CreateAuctionPage() {
  const navigate = useNavigate()

  async function save(values: CreateAuctionValues) {
    const id = await createAuction(values)
    // replace: "back" should not return to a form that was already sent.
    await navigate(`/auctions/${id}`, { replace: true })
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-bold">İlan ver</h1>
      <p className="mt-1 mb-6 text-slate-400">İlanın önce taslak olarak kaydedilir, yalnızca sen görürsün.</p>
      <AuctionForm defaultValues={getDefaultValues()} submitLabel="Taslak olarak kaydet" onSave={save} />
    </div>
  )
}

// A suggestion that already passes the rules: starts tomorrow, runs for a week.
function getDefaultValues(): CreateAuctionInput {
  const start = Date.now() + ONE_DAY

  return {
    title: '',
    categoryId: '',
    description: '',
    startingPrice: '',
    minIncrement: '',
    buyNowPrice: '',
    startsAt: toDateTimeInput(new Date(start)),
    endsAt: toDateTimeInput(new Date(start + 7 * ONE_DAY)),
  }
}
