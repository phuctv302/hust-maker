const { promisify } = require('util');
const jwt = require('jsonwebtoken');

const User = require('../models/user.model');
const catchAsync = require('../utils/catch.async');
const factory = require('./handler.factory');
const AppError = require('../utils/app.error');

exports.getUserFromToken = catchAsync(async (req, res, next) => {
	const {token} = req.body;

	const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

	const currentUser = await User.findById(decoded.id);
	res.status(200).json({
		status: 'success',
		data: currentUser
	});
});

exports.getUser = factory.getOne(User);
exports.getAllUsers = factory.getAll(User);

// Do NOT update passwords with this!
exports.updateUser = factory.updateOne(User);
exports.deleteUser = factory.deleteOne(User);