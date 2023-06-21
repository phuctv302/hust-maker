const Product = require('../models/product.model');
const factory = require('./handler.factory');
const catchAsync = require('../utils/catch.async');

exports.createProduct = catchAsync(async (req, res, next) => {
	req.body.image = req.file.filename;

	const newProduct = await Product.create(req.body);

	res.status(201).json({
		status: 'success',
		data: newProduct
	})
});


exports.getProduct = factory.getOne(Product);
exports.getAllProducts = factory.getAll(Product);
exports.updateProduct = factory.updateOne(Product);
exports.deleteProduct = factory.deleteOne(Product);