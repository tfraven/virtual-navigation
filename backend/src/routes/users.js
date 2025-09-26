const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, createUser, updateUser, deleteUser, getUserStats, makeInactive, makeActive } = require('../controllers/userController');
const { authenticate, isAdmin, isSuperAdmin } = require('../middleware/auth');
const { validateUserRegistration, validateUserUpdate, validateObjectId, validatePagination } = require('../middleware/validation');

router.use(authenticate);
router.get('/stats', isAdmin, getUserStats);
router.get('/', isAdmin, validatePagination, getAllUsers);
router.put('/:id/inactive', isSuperAdmin, validateObjectId('id'), makeInactive);
router.put('/:id/active', isSuperAdmin, validateObjectId('id'), makeActive);
router.delete('/:id', isSuperAdmin, validateObjectId('id'), deleteUser);
router.get('/:id', isAdmin, validateObjectId('id'), getUserById);
router.post('/', isAdmin, validateUserRegistration, createUser);
router.put('/:id', isAdmin, validateObjectId('id'), validateUserUpdate, updateUser);

module.exports = router;


