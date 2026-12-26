/**
 * Compresses an uploaded image file on the client using an offscreen Canvas
 * so Android phone photos stay fast and fit comfortably inside LocalStorage.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1080,
  quality = 0.78
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('শুধুমাত্র ছবি ফাইল (JPG, PNG, WebP) নির্বাচন করুন।')
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('ছবি পড়া যায়নি।'))
    }
    reader.onerror = () => reject(new Error('ছবি ফাইল পড়ার সময় সমস্যা হয়েছে।'))
    reader.readAsDataURL(file)
  })

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('ছবি ডিকোড করা যায়নি।'))
    image.src = dataUrl
  })

  let { width, height } = img
  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      height = Math.round((height * maxDimension) / width)
      width = maxDimension
    } else {
      width = Math.round((width * maxDimension) / height)
      height = maxDimension
    }
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return dataUrl

  ctx.fillStyle = '#18201e'
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(img, 0, 0, width, height)

  return canvas.toDataURL('image/jpeg', quality)
}

export async function getAudioFileDuration(blobOrFile: Blob): Promise<number> {
  const objectUrl = URL.createObjectURL(blobOrFile)
  try {
    const duration = await new Promise<number>((resolve, reject) => {
      const audio = document.createElement('audio')
      audio.preload = 'metadata'
      audio.onloadedmetadata = () => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          resolve(audio.duration)
        } else {
          resolve(0)
        }
      }
      audio.onerror = () => reject(new Error('অডিও ফাইল পড়া যায়নি।'))
      audio.src = objectUrl
    })
    return duration
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}
