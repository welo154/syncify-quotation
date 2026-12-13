/**
 * Message for an unexpected failure calling the server (network drop, server
 * crash). Production hides server error details, so never show the raw text.
 */
export function networkMessage(_error: unknown, fallback: string): string {
  return `${fallback} Check your connection and try again.`;
}
