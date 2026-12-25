import { type NextFunction, type Request, type Response } from 'express';
import { type User } from '@supabase/supabase-js';
import { getSupabaseClient } from '../db/supabaseSync.ts';
import { getOrCreateUser } from '../db/users.ts';
import { type UserRole } from '../types/app.ts';

export interface AuthRequest extends Request {
  user?: User;
  userRole?: UserRole;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Non autorisé : jeton manquant.' });
    return;
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      res.status(503).json({ error: 'Configuration Supabase manquante.' });
      return;
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);
    if (error || !user) {
      throw error ?? new Error('Supabase user not found.');
    }

    const synced = await getOrCreateUser(
      user.id,
      user.email || '',
      typeof user.user_metadata.full_name === 'string'
        ? user.user_metadata.full_name
        : ''
    );
    req.user = user;
    req.userRole = synced.role;
    next();
  } catch (error) {
    console.error('Error verifying Supabase access token:', error);
    res.status(401).json({ error: 'Non autorisé : jeton invalide.' });
  }
};
