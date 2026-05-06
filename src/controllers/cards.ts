import { Request, Response } from 'express';
import Card from '../models/card';
import { BAD_REQUEST, NOT_FOUND, SERVER_ERROR, FORBIDDEN } from '../helpers/errorConst';

export const getCards = (req: Request, res: Response) => {
  Card.find({})
    .then((cards) => res.send(cards))
    .catch(() => res.status(SERVER_ERROR).send({ message: 'Ошибка при получении карточек' }));
};

export const createCard = (req: Request, res: Response) => {
  const { name, link } = req.body;

  Card.create({
    name,
    link,
    owner: (req as any).user._id,
  })
    .then((card) => res.status(201).send(card))
    .catch((err) => {
      if (err.name === 'ValidationError') {
        return res.status(BAD_REQUEST).send({ message: 'Переданы некорректные данные' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при создании карточки' });
    });
};

export const deleteCard = (req: Request, res: Response) => {
  Card.findById(req.params.cardId)
    .then((card) => {
      if (!card) {
        return res.status(NOT_FOUND).send({ message: 'Карточка не найдена' });
      }

      if (card.owner.toString() !== (req as any).user._id) {
        return res.status(FORBIDDEN).send({ message: 'Нельзя удалить чужую карточку' });
      }

      return Card.findByIdAndDelete(req.params.cardId)
        .then((deletedCard) => res.send(deletedCard));
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'Некорректный id карточки' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при удалении карточки' });
    });
};

export const likeCard = (req: Request, res: Response) => {
  Card.findByIdAndUpdate(
    req.params.cardId,
    { $addToSet: { likes: (req as any).user._id } },
    { new: true },
  )
    .then((card) => {
      if (!card) {
        return res.status(NOT_FOUND).send({ message: 'Карточка не найдена' });
      }

      return res.send(card);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'Некорректный id карточки' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при лайке карточки' });
    });
};

export const dislikeCard = (req: Request, res: Response) => {
  Card.findByIdAndUpdate(
    req.params.cardId,
    { $pull: { likes: (req as any).user._id } },
    { new: true },
  )
    .then((card) => {
      if (!card) {
        return res.status(NOT_FOUND).send({ message: 'Карточка не найдена' });
      }

      return res.send(card);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        return res.status(BAD_REQUEST).send({ message: 'Некорректный id карточки' });
      }

      return res.status(SERVER_ERROR).send({ message: 'Ошибка при дизлайке карточки' });
    });
};