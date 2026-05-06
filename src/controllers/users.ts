import { Request, Response } from 'express';
import User from '../models/user';
import { BAD_REQUEST, NOT_FOUND, SERVER_ERROR, UNAUTHORIZED } from '../helpers/errorConst';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const getUsers = (req: Request, res: Response) => {
  User.find({})
    .then((users) => res.send(users))
    .catch(() => res.status(SERVER_ERROR).send({ message: 'Ошибка при получении пользователей' }));
};

export const getUserById = (req: Request, res: Response) => {
  User.findById(req.params.userId)
    .then((user) => {
      if (!user) {
        return res.status(NOT_FOUND).send({ message: 'Пользователь не найден' });
      }

      return res.send(user);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'Некорректный id пользователя' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при получении пользователя' });
    });
};

export const createUser = (req: Request, res: Response) => {
  const {
    name,
    about,
    avatar,
    email,
    password,
  } = req.body;

  bcrypt.hash(password, 10)
    .then((hash) => User.create({
      name,
      about,
      avatar,
      email,
      password: hash,
    }))
    .then((user) => res.status(201).send(user))
    .catch((err) => {
      if (err.name === 'ValidationError') {
        return res.status(BAD_REQUEST).send({ message: 'Переданы некорректные данные' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при создании пользователя' });
    });
};

export const updateUser = (req: Request, res: Response) => {
  const { name, about } = req.body;

  User.findByIdAndUpdate(
    (req as any).user._id,
    { name, about },
    { new: true, runValidators: true },
  )
    .then((user) => {
      if (!user) {
        return res.status(NOT_FOUND).send({ message: 'Пользователь не найден' });
      }

      return res.send(user);
    })
    .catch((err) => {
      if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'Переданы некорректные данные' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при обновлении пользователя' });
    });
};

export const updateAvatar = (req: Request, res: Response) => {
  const { avatar } = req.body;

  User.findByIdAndUpdate(
    (req as any).user._id,
    { avatar },
    { new: true, runValidators: true },
  )
    .then((user) => {
      if (!user) {
        return res.status(NOT_FOUND).send({ message: 'Пользователь не найден' });
      }

      return res.send(user);
    })
    .catch((err) => {
      if (err.name === 'ValidationError' || err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'Переданы некорректные данные' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при обновлении аватара пользователя' });
    });
};
const JWT_SECRET = 'some-secret-key';

export const login = (req: Request, res: Response) => {
  const { email, password } = req.body;

  User.findOne({ email }).select('+password')
    .then((user) => {
      if (!user) {
        return Promise.reject(new Error('Unauthorized'));
      }

      return bcrypt.compare(password, user.password)
        .then((matched) => {
          if (!matched) {
            return Promise.reject(new Error('Unauthorized'));
          }

          const token = jwt.sign(
            { _id: user._id },
            JWT_SECRET,
            { expiresIn: '7d' },
          );

          return res.send({ token });
        });
    })
    .catch((err) => {
      if (err.message === 'Unauthorized') {
        return res.status(UNAUTHORIZED).send({ message: 'Неправильные почта или пароль' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при авторизации' });
    });
};

export const getCurrentUser = (req: Request, res: Response) => {
  User.findById((req as any).user._id)
    .then((user) => {
      if (!user) {
        return res.status(NOT_FOUND).send({ message: 'Пользователь не найден' });
      }

      return res.send(user);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'Некорректный id пользователя' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при получении пользователя' });
    });
};