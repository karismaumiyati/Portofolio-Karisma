// Vercel Function behind the pixel pet guestbook: GET lists messages, POST adds one.
import { withApi } from '../lib/petApi.js';

export const GET = () => withApi((api) => api.list());
export const POST = (request: Request) => withApi((api) => api.post(request));
