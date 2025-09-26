const express = require('express');
const router = express.Router();
const { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment, getDepartmentStats, getDepartmentUsers, getDepartmentLocations } = require('../controllers/departmentController');
const { authenticate, isAdmin, isSuperAdmin } = require('../middleware/auth');
const { validateDepartmentCreate, validateObjectId, validatePagination } = require('../middleware/validation');

router.get('/', validatePagination, getAllDepartments);
router.get('/stats', getDepartmentStats);
router.get('/:id', validateObjectId('id'), getDepartmentById);
router.use(authenticate);
router.get('/:id/users', isAdmin, validateObjectId('id'), validatePagination, getDepartmentUsers);
router.get('/:id/locations', isAdmin, validateObjectId('id'), validatePagination, getDepartmentLocations);
router.use(isSuperAdmin);
router.post('/', validateDepartmentCreate, createDepartment);
router.put('/:id', validateObjectId('id'), validateDepartmentCreate, updateDepartment);
router.delete('/:id', validateObjectId('id'), deleteDepartment);

module.exports = router;


