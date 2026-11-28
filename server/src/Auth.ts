import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { database } from '../prisma/db.ts';
import type { Request, Response } from 'express';

interface User {
  id: number;
  username: string;
  passwordHash: string;
  role: 'admin' | 'user';
  createdAt: Date;
}

export interface Session extends jwt.JwtPayload {
  name: string;
  role: string;
}

interface ErrorResponse {
  message: string;
}

const genericError: ErrorResponse = {
  message: 'An error occured while processing your request',
};

const secretError = 'JWT secret undefined';

const tokenExpirition = '1d';

const validateSecret = (secret: string | undefined): string => {
  if (!secret) throw new Error(secretError);
  return secret;
};

const login = async (req: Request, res: Response) => {
  const users: User[] = await database.orm.public.User.all();
  const { username, password } = req.body;

  const user: User | undefined = users.find((user) => {
    if (user.username === username) {
      return user;
    }
  });

  if (!user) throw new Error('The user is undefined');

  bcrypt.compare(password, user.passwordHash, (err, isMatch) => {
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

const logout = (_req: Request, res: Response) => {
  res.clearCookie('token');
  console.log('logout endpoint hit');
  return res.status(200).json({ message: 'logged out' });
};

const check = (req: Request, res: Response) => {
  console.log('/auth/check endpoint hit');
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ authenticated: false });
  }

  try {
    const secret = validateSecret(process.env.JWT_SECRET);
    const session = jwt.verify(token, secret) as Session;
    return res.status(200).json({
      authenticated: true,
      user: {
        username: session.name,
        role: session.role,
      },
    });
  } catch (error) {
    return res.status(401).json({ authenticated: false });
  }
};

const getSession = (request: Request): Session => {
  return jwt.verify(
    request.cookies.token,
    process.env.JWT_SECRET as string,
  ) as Session;
};

const validateSession = (session: string | Session) => {
  if (!session) return false;
  return true;
};

export { login, check, logout, getSession, validateSession };
