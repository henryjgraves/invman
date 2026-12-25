import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { database } from '../prisma/db';
import type { Request, Response } from 'express';
import type { StoredUser, ErrorResponse, Session, User } from '@/types';

const genericError: ErrorResponse = {
  message: 'An error occured while processing your request',
};

const secretError = 'JWT secret undefined';
const tokenExpirition = '1d';

const validateSecret = (secret: string | undefined): string => {
  if (!secret) throw new Error(secretError);
  return secret;
};

export const validatePassword = async (user: User, response: Response) => {
  const userToCheck = await database.orm.public.User.whereUnique({
    username: user.username,
  }).first();

  bcrypt.compare(
    user.password as string,
    userToCheck?.passwordHash as string,
    (err, isMatch) => {
      if (err) {
        console.error('Error comparing passwords: ', err);
        return response.status(500).json(genericError);
      }

      if (isMatch) {
        return response.status(200).send(true);
      }

      return response.status(200).send(false);
    },
  );
};

export const login = async (req: Request, res: Response) => {
  const users: StoredUser[] = await database.orm.public.User.all();
  const { username, password } = req.body;

  const user: StoredUser | undefined = users.find((user) => {
    if (user.username === username) {
      return user;
    }
  });

  if (!user) throw new Error('The user is undefined');

  bcrypt.compare(password, user.passwordHash as string, (err, isMatch) => {
    if (err) {
      console.error('Error comparing passwords:', err);
      return res.status(500).json(genericError);
    }
    if (isMatch) {
      console.log('Password match for user:', username);

      const payload = {
        name: user.username,
        role: user.role,
      };

      const secret = validateSecret(process.env.JWT_SECRET);

      // digitally sign user payload with secret to create token
      const token = jwt.sign(payload, secret, { expiresIn: tokenExpirition });

      // set up cookie
      res.cookie('token', token, {
        httpOnly: true, // prevent client side JS access
        secure: false, // not using https, change this for staging
        sameSite: 'strict', // prevent CSRF attacks?
      });

      return res.json({
        username: user.username,
        displayname: user.username,
        role: user.role,
        message: 'Login successful!',
        token: token,
      });
    } else {
      console.log('Password mismatch for user:', username);
      return res.status(401).json({ message: 'Invalid username or password.' });
    }
  });
};

export const logout = (_req: Request, res: Response) => {
  res.clearCookie('token');
  return res.status(200).json({ message: 'logged out' });
};

export const check = (req: Request, res: Response) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(200).json({ authenticated: false });
  }

  try {
    const secret = validateSecret(process.env.JWT_SECRET);
    const session = jwt.verify(token, secret) as Session;

    return res.status(200).json({
      authenticated: true,
      user: {
        username: session.name,
        role: session.role,
        preferences: session.preferences,
      },
    });
  } catch (error) {
    console.error('Error while performing auth check: ', error);
  }

  return res.status(200).json({ authenticated: false });
};

export const getSession = (request: Request): Session | null => {
  if (!request.cookies.token) return null;
  return jwt.verify(
    request.cookies.token,
    process.env.JWT_SECRET as string,
  ) as Session;
};

export const validateSession = (request: Request) => {
  if (!getSession(request)) return false;
  return true;
};

export const validateAdmin = (request: Request) => {
  const session = getSession(request) as Session;

  if (!session || session.role === 'user') {
    return false;
  }

  if (session.role === 'admin') {
    return true;
  }

  return true;
};

export const isManager = (request: Request) => {
  const session = getSession(request) as Session;

  console.log(session.role);

  if (!session || session.role !== 'manager') {
    return false;
  }

  return true;
};

export const isAdmin = (request: Request) => {
  const session = getSession(request) as Session;

  if (!session || session.role !== 'admin') {
    return false;
  }

  return true;
};

export const getSessionUser = (request: Request): string => {
  return getSession(request)?.name as string;
};

export default {
  login,
  logout,
  check,
  validateSession,
  validatePassword,
  validateAdmin,
  isAdmin,
  isManager,
  getSession,
  getSessionUser,
};
