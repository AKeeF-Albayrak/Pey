import { ImageIcon } from 'lucide-react'

// A photo that fills its parent, or an icon if there is none. The parent decides the size and needs
// "relative". alt="" because the title always stands next to it.
export function Thumbnail({ url }: { url: string | null }) {
  if (!url) {
    return (
      <span className="absolute inset-0 flex items-center justify-center bg-line text-slate-500">
        <ImageIcon className="size-1/3 max-h-14 max-w-14" />
      </span>
    )
  }

  // lazy: photos further down the page load when the visitor scrolls to them.
  return <img src={url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
}
