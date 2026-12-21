/** Wire types for the auth API (mirrors the backend Zod schemas field for field). */

export interface Session {
  accessToken: string;
  user: { id: string; email: string; employeeId: string };
}
