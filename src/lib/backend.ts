const DEFAULT_BACKEND_URL = "http://localhost:8000/api/v1"

export function getBackendApiBase() {
  return process.env.BACKEND_URL ?? DEFAULT_BACKEND_URL
}

export function backendUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  return `${getBackendApiBase()}${normalizedPath}`
}
