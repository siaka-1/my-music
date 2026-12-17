export async function generateMusic({ prompt, genre, mood, language, duration }) {
  const endpoint = import.meta.env.VITE_MUSIC_API_URL
  if (!endpoint) return null

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, genre, mood, language, duration }),
  })

  if (!response.ok) {
    throw new Error(`Échec de génération (${response.status})`)
  }

  return response.json()
}
