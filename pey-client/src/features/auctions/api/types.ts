// Mirrors CategoryResponse in the API. TypeScript can't check this against the C# record,
// so when that record changes, this type has to be changed by hand.
export type Category = {
  id: string // A Guid in C#; JSON has no Guid type, so it arrives as text.
  name: string
  slug: string
}
