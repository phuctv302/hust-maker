const router = require('express').Router();

const templateController = require('../controllers/template.controller');
const authController = require('../controllers/auth.controller');

router.get('/mines', authController.protect, templateController.getMines);

router
	.route('/')
	.get(templateController.getAllTemplates)
	.post(templateController.createTemplate);

router.route('/:id').patch(templateController.updateTemplate);

module.exports = router;
