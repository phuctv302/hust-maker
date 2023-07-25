const catchAsync = require('../utils/catch.async');
const AppError = require('../utils/app.error');
const APIFeatures = require('../utils/api.features');

exports.deleteOne = (Model) =>
	catchAsync(async (req, res, next) => {
		const doc = await Model.findByIdAndDelete(req.params.id);

		if (!doc) {
			return next(new AppError('No document found with that ID', 404));
		}

		res.status(200).json({
			status: 'success',
			data: null,
		});
	});

exports.updateOne = (Model) =>
	catchAsync(async (req, res, next) => {
		const doc = await Model.findByIdAndUpdate(req.params.id, req.body, {
			new: true,
			runValidators: true,
		});

		if (!doc) {
			return next(new AppError('No document found with that ID', 404));
		}

		res.status(200).json({
			status: 'success',
			data: doc
		});
	});

exports.createOne = (Model) =>
	catchAsync(async (req, res, next) => {
		const doc = await Model.create(req.body);
		console.log('creating order: ');
		console.log(req.body.image);

		res.status(201).json({
			status: 'success',
			data: doc
		});
	});

exports.getOne = (Model, popOptions) =>
	catchAsync(async (req, res, next) => {
		let query = Model.findById(req.params.id);
		if (popOptions) query = query.populate(popOptions);
		const doc = await query;

		if (!doc) {
			return next(new AppError('No document found with that ID', 404));
		}

		res.status(200).json({
			status: 'success',
			data: doc
		});
	});

exports.getAll = (Model) =>
	catchAsync(async (req, res, next) => {
		const features = new APIFeatures(Model.find(), req.query)
			.filter()
			.sort()
			.limitFields()
			.paginate();

		const doc = await features.query;
		const total = await Model.count();

		// SEND RESPONSE
		res.status(200).json({
			status: 'success',
			result: doc.length,
			total,
			data: doc
		});
	});

// helpers

// filter object to be updated
exports.filterObj = (obj, ...allowFields) => {
	const newObj = {};
	Object.keys(obj).forEach((el) => {
		if (allowFields.includes(el)) newObj[el] = obj[el];
	});

	return newObj;
};
