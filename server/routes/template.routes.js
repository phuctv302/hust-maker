const router = require('express').Router();

const templateController = require('../controllers/template.controller');
const authController = require('../controllers/auth.controller');
const permissionRouter = require('./template.permission.routes');

router.use('/:templateId/permissions', permissionRouter);

router.use(authController.protect);

router.get('/mines', templateController.getMines);
router.get('/shared', templateController.getShared);

router.route('/').get(templateController.getAllTemplates).post(templateController.createTemplate);

router.route('/:id').get(templateController.getTemplate).patch(templateController.updateTemplate);

module.exports = router;
