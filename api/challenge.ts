// Vercel Function: hands out the bot check that POST /api/messages asks for.
import { withApi } from '../lib/petApi.js';

export const GET = () => withApi((api) => api.challenge());
