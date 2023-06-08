const multer = require('multer');
const uuidv4 = require('uuid/v4');

const handlerFactory = require('./handler.factory');
const ImageAsset = require('../models/image.asset.model');

const catchAsync = require('../utils/catch.async');
const AppError = require('../utils/app.error');

const multerStorage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, './public/images/image.assets');
	},
	filename: (req, file, cb) => {
		const fileName = file.originalname.toLowerCase().split(' ').join('-');
		cb(null, `${uuidv4()}-${fileName}`);
	}
});

const upload = multer({
	storage: multerStorage,
	fileFilter: (req, file, cb) => {
		if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg') {
			cb(null, true);
		} else {
			cb(null, false);
			return cb(new AppError('Only .png, .jpg and .jpeg format allowed!', 400));
		}
	}
});

exports.uploadImage = upload.single('uploadImage');

exports.createImageAsset = catchAsync(async (req, res, next) => {
	if (!req.body.userId){
		req.body.userId = req.user.id || req.user._id;
	}
	req.body.url = req.file.filename;
	console.log(req.file);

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