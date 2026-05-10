import { Request, Response, NextFunction } from 'express';
import Card from '../models/card';
import { RequestWithUser } from '../types/request';
import BadRequestError from '../errors/bad-request-error';
import NotFoundError from '../errors/not-found-error';
import ForbiddenError from '../errors/forbidden-error';

import {
  CREATED,
  MESSAGE_BAD_REQUEST,
  MESSAGE_CARD_NOT_FOUND,
  MESSAGE_FORBIDDEN_DELETE_CARD,
  MESSAGE_INVALID_CARD_ID,
} from '../helpers/codesAndMessagesConst';

export const getCards = (req: Request, res: Response, next: NextFunction) => {
  Card.find({})
    .then((cards) => res.send(cards))
    .catch(next);
};

export const createCard = (req: Request, res: Response, next: NextFunction) => {
  const { name, link } = req.body;

  Card.create({
    name,
    link,
    owner: (req as RequestWithUser).user._id,
  })
    .then((card) => res.status(CREATED).send(card))
    .catch((err) => {
      if (err.name === 'ValidationError') {
        next(new BadRequestError(MESSAGE_BAD_REQUEST));
        return;
      }

      next(err);
    });
};

export const deleteCard = (req: Request, res: Response, next: NextFunction) => {
  Card.findById(req.params.cardId)
    .then((card) => {
      if (!card) {
        next(new NotFoundError(MESSAGE_CARD_NOT_FOUND));
        return;
      }

      if (card.owner.toString() !== (req as RequestWithUser).user._id) {
        next(new ForbiddenError(MESSAGE_FORBIDDEN_DELETE_CARD));
        return;
      }

      Card.findByIdAndDelete(req.params.cardId)
        .then((deletedCard) => res.send(deletedCard))
        .catch(next);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        next(new BadRequestError(MESSAGE_INVALID_CARD_ID));
        return;
      }

      next(err);
    });
};

export const likeCard = (req: Request, res: Response, next: NextFunction) => {
  Card.findByIdAndUpdate(
    req.params.cardId,
    { $addToSet: { likes: (req as RequestWithUser).user._id } },
    { new: true },
  )
    .then((card) => {
      if (!card) {
        next(new NotFoundError(MESSAGE_CARD_NOT_FOUND));
        return;
      }

      res.send(card);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        next(new BadRequestError(MESSAGE_INVALID_CARD_ID));
        return;
      }

      next(err);
    });
};

export const dislikeCard = (req: Request, res: Response, next: NextFunction) => {
  Card.findByIdAndUpdate(
    req.params.cardId,
    { $pull: { likes: (req as RequestWithUser).user._id } },
    { new: true },
  )
    .then((card) => {
      if (!card) {
        next(new NotFoundError(MESSAGE_CARD_NOT_FOUND));
        return;
      }

      res.send(card);
    })
    .catch((err) => {
      if (err.name === 'CastError') {
        next(new BadRequestError(MESSAGE_INVALID_CARD_ID));
        return;
      }

      next(err);
    });
};
