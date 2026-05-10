import dotenv from 'dotenv';

dotenv.config();

export const PORT = process.env.PORT || 3000;

export const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/mestodb';

export const JWT_SECRET = process.env.JWT_SECRET || 'some-secret-key';
