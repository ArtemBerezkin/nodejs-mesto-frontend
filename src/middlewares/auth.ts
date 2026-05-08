import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { RequestWithUser } from '../types/request';

const JWT_SECRET = 'some-secret-key';

export const auth = (req: Request, res: Response, next: NextFunction) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return res.status(401).send({ message: 'Необходима авторизация' });
  }

  const token = authorization.replace('Bearer ', '');

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    (req as RequestWithUser).user = payload as { _id: string };

    return next();
  } catch (err) {
    return res.status(401).send({ message: 'Необходима авторизация' });
  }
};
export default auth;
