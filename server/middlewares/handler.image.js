const uuidv4 = require('uuid/v4');
const multer = require('multer');

const AppError = require('../utils/app.error');

exports.uploadImage = (fileName, folder) => {
	const multerStorage = multer.diskStorage({
		destination: (req, file, cb) => {
			cb(null, `./public/images/${folder}`);
		},
		filename: (req, file, cb) => {
			const savedFileName = file.originalname.toLowerCase().split(' ').join('-');
			cb(null, `${uuidv4().slice(0, 8)}-${savedFileName}`);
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
	
	return upload.single(fileName)
};