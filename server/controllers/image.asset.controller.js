const handlerFactory = require('./handler.factory');
const ImageAsset = require('../models/image.asset.model');

const catchAsync = require('../utils/catch.async');

exports.createImageAsset = catchAsync(async (req, res, next) => {
	if (!req.body.userId){
		req.body.userId = req.user.id || req.user._id;
	}
	req.body.url = req.file.filename;

	const newImageAsset = await ImageAsset.create(req.body);

	res.status(201).json({
		status: 'success',
		data: newImageAsset
	})
});

exports.getImagesByUser = catchAsync(async(req, res, next) => {
	const imageAssets = await ImageAsset.find({userId: req.user.id});

	res.status(200).json({
		result: imageAssets.length,
		status: 'success',
		data: imageAssets
	})
})

exports.deleteImageAsset = handlerFactory.deleteOne(ImageAsset);