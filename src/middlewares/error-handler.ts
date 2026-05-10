/* eslint-disable no-unused-vars */
import { Request, Response, NextFunction } from 'express';
import { SERVER_ERROR, SERVER_ERROR_MESSAGE } from '../helpers/codesAndMessagesConst';

interface ErrorWithStatus extends Error {
  statusCode?: number;
}

const errorHandler = (
  err: ErrorWithStatus,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const statusCode = err.statusCode || SERVER_ERROR;

  res.status(statusCode).send({
    message: statusCode === SERVER_ERROR ? SERVER_ERROR_MESSAGE : err.message,
  });
};

export default errorHandler;
