const express = require('express');

const productController = require('../controllers/product.controller');
const authController = require('../controllers/auth.controller');
const handlerImage = require('../middlewares/handler.image');

const router = express.Router();

router.use(authController.protect);

router.get('/list', productController.getAllProducts);

router
	.route('/')
	.get(productController.getProducts)
	.post(
		authController.restrictTo('admin', 'owner'),
		handlerImage.uploadImage('image'),
		handlerImage.resizeImage(2000),
		productController.createProduct
	);

router.use(authController.restrictTo('admin', 'owner'));
router
	.route('/:id')
	.get(productController.getProduct)
	.patch(productController.updateProduct)
	.delete(productController.deleteProduct);

module.exports = router;
