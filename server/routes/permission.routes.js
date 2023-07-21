const express = require('express');
const permissionController = require('../controllers/permission.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router({ mergeParams: true });

router.use(authController.protect);

router
	.route('/:token')
	.get(permissionController.getPermissionByToken)

router.get('/:designId/:userId', permissionController.getDesignPermission);

router
	.route('/')
	.get(permissionController.getAllPermissions)
	.post(permissionController.createPermission);

router.route('/:token').patch(permissionController.updatePermission);
router.route('/:id').patch(permissionController.updatePermission);

module.exports = router;
