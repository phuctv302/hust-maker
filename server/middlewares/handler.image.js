const uuidv4 = require('uuid/v4');
const multer = require('multer');
const sharp = require('sharp');
const fs = require('fs');

const AppError = require('../utils/app.error');
const catchAsync = require('../utils/catch.async');

exports.uploadImage = (fileName, folder, isResized = false) => {
	const multerStorage = multer.memoryStorage();;

	const upload = multer({
		storage: multerStorage,
		fileFilter: (req, file, cb) => {
			if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg') {
				cb(null, true);
			} else {
				cb(null, false);
				return cb(new AppError('Only .png, .jpg and .jpeg format allowed!', 400));
			}
		},
	});

	return upload.single(fileName);
};

exports.resizeImage = (width, height) =>
	catchAsync(async (req, res, next) => {
		if (!req.file) return next();

		// for updateMe to use
		
		req.file.filename = `user-${req.user.id}-${Date.now()}.png`;

		if (height) {
			await sharp(req.file.buffer)
				.resize(width, height)
				.toFormat('png')
				.png({ quality: 90, palette: true })
		} else {
			await sharp(req.file.buffer)
				.toFormat('png')
				.resize({ width, fit: sharp.fit.inside})
				.png({ quality: 90, palette: true })
		}

		next();
	});
