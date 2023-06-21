const express = require('express');

const productController = require('../controllers/product.controller');
const handlerImage = require('../middlewares/handler.image');

const router = express.Router();

router
	.route('/')
	.get(productController.getAllProducts)
	.post(handlerImage.uploadImage('image', 'products'), productController.createProduct);
router
	.route('/:id')
	.get(productController.getProduct)
	.patch(productController.updateProduct)
	.delete(productController.deleteProduct);

module.exports = router;