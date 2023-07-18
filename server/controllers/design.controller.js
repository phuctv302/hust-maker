const fs = require('fs');

const Design = require('../models/design.model');
const Product = require('../models/product.model');
const AppError = require('../utils/app.error');
const catchAsync = require('../utils/catch.async');
const factory = require('./handler.factory');
const APIFeatures = require('../utils/api.features');

exports.getMyDesigns = catchAsync(async(req, res, next) => {
	const features = new APIFeatures(Design.find({user: req.user.id}), req.query)
			.filter()
			.sort()
			.limitFields()
			.paginate();

		const myDesigns = await features.query;
		const total = await Design.count({user: req.user.id});

		// SEND RESPONSE
		res.status(200).json({
			status: 'success',
			result: myDesigns.length,
			total,
			data: myDesigns
		});
})

exports.createDesign = catchAsync(async (req, res, next) => {
	const {productId} = req.body;

	const product = await Product.findById(productId);
	if (!product){
		return next(new AppError('No product found with that id', 404));
	}

	req.body.product = {
		name: product.name,
		image: product.image
	}

	const newDesign = await Design.create(req.body);

	res.status(201).json({
		status: 'success',
		data: newDesign
	});
});
exports.getDesign = factory.getOne(Design);
exports.getAllDesigns = factory.getAll(Design);
exports.updateDesign = catchAsync(async (req, res, next) => {
	const {id} = req.params;

	const {thumbnail} = req.body;
	const base64Data = thumbnail.replace(/^data:image\/\w+;base64,/, '');
	const bufferData = Buffer.from(base64Data, 'base64');

	const filename = `${id}-update.png`;
	const filePath = `images/designs/${filename}`;
	fs.writeFileSync(`public/${filePath}`, bufferData);

	req.body.thumbnail = filename;

	const updatedDesign = await Design.findByIdAndUpdate(id, req.body, {
		new: true,
		runValidators: true
	});

	res.status(200).json({
		status: 'success',
		data: {
			doc: updatedDesign
		}
	})
});
exports.deleteDesign = factory.deleteOne(Design);