import { fromNodeHeaders } from 'better-auth/node';

// Authorization checks must run on the server, never on frontend claims.
export function createRequireAuth(auth) {
  return async function requireAuth(req, res, next) {
    try {
      const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      if (!session?.user?.id || !session?.session) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      req.user = session.user;
      return next();
    } catch {
      // A failed session lookup is not evidence that the caller is anonymous.
      return res.status(503).json({ error: 'Authentication unavailable' });
    }
  };
}
