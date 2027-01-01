import { useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'
import { api } from '../../../shared/api/client'
import { ImageError, prepareImage } from '../prepareImage'
import { refreshAuctions } from './refreshAuctions'

export async function uploadImage(auctionId: string, image: Blob) {
  // 1. Ask the API for an address that accepts exactly this file.
  const { data } = await api.post<{ uploadUrl: string; objectKey: string }>(`/auctions/${auctionId}/images/upload-url`, {
    contentType: image.type,
    size: image.size,
  })

  // 2. Send the file straight to MinIO. Plain axios and not our "api": that one would add the user's
  // token, which is none of the storage's business. The address itself is the permission.
  await axios.put(data.uploadUrl, image, { headers: { 'Content-Type': image.type } })

  // 3. Tell the API that it is there. Only now the photo belongs to the auction.
  await api.post(`/auctions/${auctionId}/images`, { objectKey: data.objectKey })
}

export function useUploadImages(auctionId: string) {
  const [uploadedCount, setUploadedCount] = useState(0)

  const mutation = useMutation<void, ImageError | Error, File[]>({
    mutationFn: async (files) => {
      setUploadedCount(0)

      // One after the other and not all at once: the photos keep the order in which they were chosen,
      // and the API refuses two changes to the same auction at the same moment.
      for (const file of files) {
        await uploadImage(auctionId, await prepareImage(file))
        setUploadedCount((count) => count + 1)
      }
    },
    // After an error too: the photos before the failed one are already saved.
    onSettled: refreshAuctions,
  })

  return { ...mutation, uploadedCount }
}

export function useDeleteImage(auctionId: string) {
  return useMutation({
    mutationFn: (imageId: string) => api.delete(`/auctions/${auctionId}/images/${imageId}`),
    onSettled: refreshAuctions,
  })
}
