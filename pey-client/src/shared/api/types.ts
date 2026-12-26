// Mirrors PagedResponse<T> in Pey.Shared: every paged list in the API has this shape.
export type PagedResponse<T> = {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasNextPage: boolean
}
