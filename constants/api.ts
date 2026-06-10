/** URL base de la API (vacío = modo local con almacenamiento en el dispositivo). */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.trim() ?? ''

/** true solo si la app debe sincronizar con el backend en la nube. */
export const isCloudSyncEnabled = API_BASE_URL.length > 0
