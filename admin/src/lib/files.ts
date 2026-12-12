/* Files: uploading media with a progress bar (fetch cannot report upload progress, XMLHttpRequest can) and
   downloading Excel files, which need the token in a header, so a plain link would not do. */
import { API_URL, ApiError, getToken, queryString, type Query } from '@shared/api'
import type { Media } from '@shared/types'

function fail(status: number, text: string): ApiError {
  try {
    const data = JSON.parse(text)
    return new ApiError(status, data.code ?? 'error', typeof data.detail === 'string' ? data.detail : 'Xatolik yuz berdi')
  } catch {
    return new ApiError(status, 'error', status ? 'Xatolik yuz berdi' : 'Internet bilan aloqa yoʻq')
  }
}

/** A multipart upload of one file; `onProgress` gets 0–100. */
export function upload<T>(path: string, file: File, onProgress?: (percent: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', API_URL + path)
    const token = getToken()
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.setRequestHeader('Accept-Language', 'uz')
    xhr.upload.onprogress = e => { if (e.lengthComputable) onProgress?.(Math.round((e.loaded * 100) / e.total)) }
    xhr.onload = () => (xhr.status < 300 ? resolve(JSON.parse(xhr.responseText) as T) : reject(fail(xhr.status, xhr.responseText)))
    xhr.onerror = () => reject(fail(0, ''))
    const form = new FormData()
    form.append('file', file)
    xhr.send(form)
  })
}

/** Pictures are ready at once; a video comes back "pending" and is turned into HLS by the worker. */
export const uploadMedia = (file: File, onProgress?: (percent: number) => void) => upload<Media>('/admin/media', file, onProgress)

/** Saves the server's file under the name from Content-Disposition (e.g. mahsulotlar-2026-12-12.xlsx). */
export async function download(path: string, query: Query = {}, fallbackName = 'export.xlsx') {
  const res = await fetch(API_URL + path + queryString(query), { headers: { Authorization: `Bearer ${getToken()}`, 'Accept-Language': 'uz' } })
  if (!res.ok) throw fail(res.status, await res.text())
  const name = res.headers.get('Content-Disposition')?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i)?.[1]
  const url = URL.createObjectURL(await res.blob())
  const a = document.createElement('a')
  a.href = url
  a.download = name ? decodeURIComponent(name) : fallbackName
  a.click()
  URL.revokeObjectURL(url)
}
