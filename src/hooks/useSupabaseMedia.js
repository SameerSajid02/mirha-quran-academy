import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, supabaseConfigError } from '../lib/supabase'

const PAGE_SIZE = 100
const REFRESH_INTERVAL = 60_000

const IMAGE_EXTENSIONS = /\.(avif|gif|jpe?g|png|svg|webp)$/i
const VIDEO_EXTENSIONS = /\.(mp4|m4v|mov|ogv|ogg|webm)$/i

const isImage = (file) =>
  file.metadata?.mimetype?.toLowerCase().startsWith('image/') ||
  IMAGE_EXTENSIONS.test(file.name)

const isVideo = (file) =>
  file.metadata?.mimetype?.toLowerCase().startsWith('video/') ||
  VIDEO_EXTENSIONS.test(file.name)

async function listFolder(bucket, path = '') {
  const entries = []
  let offset = 0

  while (true) {
    const { data, error } = await supabase.storage.from(bucket).list(path, {
      limit: PAGE_SIZE,
      offset,
      sortBy: { column: 'name', order: 'asc' },
    })

    if (error) {
      throw new Error(`${bucket}/${path || '(root)'}: ${error.message}`)
    }

    const page = data ?? []
    entries.push(...page)
    if (page.length < PAGE_SIZE) break
    offset += page.length
  }

  const files = []
  const folders = entries.filter((entry) => entry.id === null && entry.name)

  for (const entry of entries) {
    if (entry.name?.startsWith('.') || entry.id === null) continue
    if (isImage(entry) || isVideo(entry)) {
      const objectPath = path ? `${path}/${entry.name}` : entry.name
      const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath)
      files.push({
        name: entry.name,
        path: objectPath,
        bucket,
        url: data.publicUrl,
        type: isImage(entry) ? 'image' : 'video',
        metadata: entry.metadata,
      })
    }
  }

  const nested = await Promise.all(
    folders.map((folder) =>
      listFolder(bucket, path ? `${path}/${folder.name}` : folder.name),
    ),
  )

  return files.concat(...nested)
}

export function useSupabaseMedia() {
  const [images, setImages] = useState([])
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(!supabaseConfigError)
  const [errors, setErrors] = useState([])
  const hasLoaded = useRef(false)
  const isRefreshing = useRef(false)

  const refresh = useCallback(async () => {
    if (supabaseConfigError) {
      setErrors([supabaseConfigError])
      setLoading(false)
      return
    }

    if (isRefreshing.current) return
    isRefreshing.current = true
    if (!hasLoaded.current) setLoading(true)

    try {
      const results = await Promise.allSettled([
        listFolder('Images'),
        listFolder('Videos'),
      ])

      const nextImages = results[0].status === 'fulfilled' ? results[0].value : []
      const nextVideos = results[1].status === 'fulfilled' ? results[1].value : []
      const nextErrors = results.flatMap((result) =>
        result.status === 'rejected'
          ? [result.reason instanceof Error ? result.reason.message : String(result.reason)]
          : [],
      )

      if (nextErrors.length) {
        console.error('Supabase media discovery failed:', nextErrors)
      }

      setImages(nextImages.filter((file) => file.type === 'image'))
      setVideos(nextVideos.filter((file) => file.type === 'video'))
      setErrors(nextErrors)
      hasLoaded.current = true
    } finally {
      isRefreshing.current = false
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const initialLoadId = window.setTimeout(refresh, 0)
    const intervalId = window.setInterval(refresh, REFRESH_INTERVAL)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.clearTimeout(initialLoadId)
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [refresh])

  return { images, videos, loading, errors }
}
