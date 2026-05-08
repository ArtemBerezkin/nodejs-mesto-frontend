/* eslint-disable no-console */
import express from 'express';
import mongoose from 'mongoose';
import usersRouter from './routes/users';
import cardsRouter from './routes/cards';
import { createUser, login } from './controllers/users';
import { auth } from './middlewares/auth';
import { requestLogger, errorLogger } from './middlewares/logger';
import NotFoundError from './errors/not-found-error';
import errorHandler from './middlewares/error-handler';

const app = express();
const { PORT = 3000 } = process.env;

app.use(express.json());

app.use(requestLogger);
app.post('/signin', login);
app.post('/signup', createUser);

app.use(auth);
app.use('/users', usersRouter);
app.use('/cards', cardsRouter);

app.use((req, res, next) => {
  next(new NotFoundError('Запрашиваемый ресурс не найден'));
});

app.use(errorLogger);
app.use(errorHandler);

async function start() {
  try {
    await mongoose.connect('mongodb://localhost:27017/mestodb');

    app.listen(PORT, () => {
      console.log(`Сервер работает на порту ${PORT}`);
    });
  } catch (err) {
    console.error('MongoDB ошибка при коннекте', err);
    process.exit(1);
  }
}

start();
