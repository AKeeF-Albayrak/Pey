import { z } from 'zod'

const ONE_HOUR = 60 * 60 * 1000
const THIRTY_DAYS = 30 * 24 * ONE_HOUR

// An input always gives text. The schema checks the text and also converts it, so after validation
// the form has real numbers and dates. Both "1250,50" and "1250.50" are accepted; "1.250" is
// refused instead of being read as 1,25.
const amount = z
  .string()
  .trim()
  .regex(/^\d{1,12}([.,]\d{1,2})?$/, 'Geçerli bir tutar yaz, örneğin 1250 veya 1250,50.')
  .transform((text) => Number(text.replace(',', '.')))
  .pipe(z.number().positive("Tutar 0'dan büyük olmalı."))

// An empty box means "no such price": null, not 0.
const optionalAmount = z
  .string()
  .transform((text) => (text.trim() === '' ? null : text))
  .pipe(amount.nullable())

// The text has no time zone, and new Date() then reads it as this computer's local time.
const dateTime = z
  .string()
  .min(1, 'Tarih ve saat seç.')
  .transform((text) => new Date(text))

// Same rules as CreateAuctionValidator in the API, which checks everything again.
export const createAuctionSchema = z
  .object({
    title: z.string().trim().min(1, 'Başlık yaz.').max(200, 'Başlık en fazla 200 karakter olabilir.'),
    categoryId: z.string().min(1, 'Kategori seç.'),
    description: z.string().trim().min(1, 'Açıklama yaz.').max(5000, 'Açıklama en fazla 5000 karakter olabilir.'),
    startingPrice: amount,
    minIncrement: amount,
    buyNowPrice: optionalAmount,
    startsAt: dateTime,
    endsAt: dateTime,
  })
  // Rules that compare two fields. They run once every field is valid by itself.
  .superRefine((auction, context) => {
    // "path" decides under which input the message appears.
    const addError = (field: keyof typeof auction, message: string) =>
      context.addIssue({ code: 'custom', path: [field], message })

    const duration = auction.endsAt.getTime() - auction.startsAt.getTime()

    if (auction.buyNowPrice !== null && auction.buyNowPrice <= auction.startingPrice) {
      addError('buyNowPrice', 'Hemen al fiyatı başlangıç fiyatından büyük olmalı.')
    }

    if (auction.startsAt.getTime() <= Date.now()) {
      addError('startsAt', 'Başlangıç zamanı gelecekte olmalı.')
    }

    if (duration <= 0) {
      addError('endsAt', 'Bitiş zamanı başlangıçtan sonra olmalı.')
    } else if (duration < ONE_HOUR || duration > THIRTY_DAYS) {
      addError('endsAt', 'Süre en az 1 saat, en fazla 30 gün olmalı.')
    }
  })

// Two types, because the schema converts: what the inputs hold (text) and what comes out of it.
export type CreateAuctionInput = z.input<typeof createAuctionSchema>
export type CreateAuctionValues = z.output<typeof createAuctionSchema>
