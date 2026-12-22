import axios from "axios";

export function getApiErrorMessage(
  error: unknown,
  fallback = "Kutilmagan xatolik yuz berdi",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    return data?.error?.message ?? data?.message ?? fallback;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}
