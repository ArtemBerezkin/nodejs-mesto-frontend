import { getUserById, getUsers, updateAvatar, updateUser, getCurrentUser } from '../controllers/users';
import { Router } from 'express';

const router = Router();

router.get('/', getUsers);
router.get('/me', getCurrentUser);
router.get('/:userId', getUserById);
router.patch('/me', updateUser);
router.patch('/me/avatar', updateAvatar);

export default router;