const handlerFactory = require('./handler.factory');
const ImageAsset = require('../models/image.asset.model');

const catchAsync = require('../utils/catch.async');
const APIFeatures = require('../utils/api.features');

exports.createImageAsset = catchAsync(async (req, res, next) => {
	if (!req.body.userId) {
		req.body.userId = req.user.id || req.user._id;
	}
	req.body.url = req.file.filename;

	const newImageAsset = await ImageAsset.create(req.body);

	res.status(201).json({
		status: 'success',
		data: newImageAsset,
	});
});

exports.getImagesByUser = catchAsync(async (req, res, next) => {
	const features = new APIFeatures(
		ImageAsset.find({ userId: req.user.id }),
		req.query
	)
		.sort()
		.limitFields()
		.paginate();

	const imageAssets = await features.query;
	const total = await ImageAsset.count();

	// SEND RESPONSE
	res.status(200).json({
		status: 'success',
		result: imageAssets.length,
		total,
		data: imageAssets,
	});
});

exports.deleteImageAsset = handlerFactory.deleteOne(ImageAsset);
