export async function parseJsonResponse<T>(response: Response): Promise<T> {
  const text = await response.text()
  const payload = text ? JSON.parse(text) : null

  if (!response.ok) {
    const message =
      payload?.detail ?? payload?.message ?? payload?.error ?? "The request could not be completed."
    throw new Error(message)
  }

  return payload as T
}
