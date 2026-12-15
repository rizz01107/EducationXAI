'use strict';

/**
 * Single source for the JWT signing secret.
 *
 * Previously both the auth route and the auth middleware fell back to the
 * literal 'dev_secret' whenever JWT_SECRET was unset, including in
 * production, which would let anyone forge a valid token. The fallback is
 * now development-only; production fails loudly instead.
 */
function getJwtSecret(env = process.env) {
  if (env.JWT_SECRET) return env.JWT_SECRET;
  if (env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable must be set in production');
  }
  return 'dev_secret';
}

module.exports = { getJwtSecret };
