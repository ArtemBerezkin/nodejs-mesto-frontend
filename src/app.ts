import express from 'express';
import mongoose from 'mongoose';
import usersRouter from './routes/users';
import cardsRouter from './routes/cards';
import { NOT_FOUND } from './helpers/errorConst';
import { RequestWithUser } from './types/request';

const app = express();
const { PORT = 3000 } = process.env;

app.use(express.json());

app.use((req, res, next) => {
  (req as RequestWithUser).user = {
    _id: '69f73fa1d6a3b6332075a2c7',
  };

  next();
});

app.use('/users', usersRouter);
app.use('/cards', cardsRouter);
app.use((req, res) => {
  res.status(NOT_FOUND).send({
    message: 'Запрашиваемый ресурс не найден',
  });
});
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