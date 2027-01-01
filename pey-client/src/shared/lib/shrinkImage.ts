const MAX_SIDE = 1600 // Pixels; enough for the large photo on the detail page.

// Draws the photo again, smaller, as a JPEG. A 6 MB phone photo becomes roughly 300 KB, and because
// only the pixels are copied, hidden data such as the GPS position of the seller's home is gone.
// Throws if the browser can't read the file as an image.
export async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file) // Also turns a photo upright if it was taken sideways.
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height)) // Never enlarge.

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))

  const context = canvas.getContext('2d')!
  // JPEG has no transparency; without this, the see-through parts of a PNG would turn black.
  context.fillStyle = 'white'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/jpeg', 0.85)
  })
}
