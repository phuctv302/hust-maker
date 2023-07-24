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

exports.getAllProducts = catchAsync(async (req, res, next) => {
	const products = await Product.find();

	res.status(200).json({
		status: 'success',
		result: products.length,
		data: products
	})
});

exports.getProduct = factory.getOne(Product);
exports.updateProduct = factory.updateOne(Product);
exports.deleteProduct = factory.deleteOne(Product);