import { useCategories } from './features/auctions/api/useCategories'

function App() {
  return (
    <main className="min-h-screen bg-slate-900 p-8 text-slate-100">
      <h1 className="text-4xl font-bold text-cyan-400">Pey</h1>
      <h2 className="mt-8 mb-4 text-xl font-semibold">Kategoriler</h2>
      <CategoryList />
    </main>
  )
}

function CategoryList() {
  // The component runs again whenever one of these values changes, so there is no
  // useState or useEffect to write.
  const { data, isPending, isError } = useCategories()

  // First the two cases without data. After these returns TypeScript knows that data is
  // Category[] and no longer "Category[] | undefined".
  if (isPending) {
    return <p className="text-slate-400">Yükleniyor...</p>
  }

  if (isError) {
    return <p className="text-red-400">Kategoriler yüklenemedi. Lütfen tekrar dene.</p>
  }

  return (
    <ul className="flex flex-wrap gap-3">
      {data.map((category) => (
        // key tells React which item is which when the list changes; a stable id, not the index.
        <li key={category.id} className="rounded-full bg-slate-800 px-4 py-2">
          {category.name}
        </li>
      ))}
    </ul>
  )
}

export default App
