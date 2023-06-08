const router = require('express').Router();

const templateController = require('../controllers/template.controller');

router.route('/').get(templateController.getAllTemplates).post(templateController.createTemplate);

router.route('/:id').patch(templateController.updateTemplate);

module.exports = router;