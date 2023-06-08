const express = require('express');

const imageAssetController = require('../controllers/image.asset.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router();

router.use(authController.protect);

router
	.route('/')
	.get(imageAssetController.getImagesByUser)
	.post(
		imageAssetController.uploadImage,
		imageAssetController.createImageAsset
	);

router.route('/:id').delete(imageAssetController.deleteImageAsset);

module.exports = router;
