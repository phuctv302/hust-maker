const uuidv4 = require('uuid/v4');
const fs = require('fs');

const Template = require('../models/template.model');
const handlerFactory = require('./handler.factory');

const catchAsync = require('../utils/catch.async');
const AppError = require('../utils/app.error');
const APIFeatures = require('../utils/api.features');

exports.createTemplate = catchAsync(async(req, res, next) => {
	const {thumbnail} = req.body;
	const base64Data = thumbnail.replace(/^data:image\/\w+;base64,/, '');
	const bufferData = Buffer.from(base64Data, 'base64');

	const filename = `${uuidv4()}.png`;
	const filePath = `images/templates/${filename}`;
	fs.writeFileSync(`public/${filePath}`, bufferData);

	req.body.thumbnail = filename;

	const newTemplate = await Template.create(req.body);

	res.status(201).json({
		status: 'success',
		data: {
			doc: newTemplate
		}
	})
});

exports.updateTemplate = catchAsync(async(req, res, next) => {
	const {thumbnail} = req.body;
	const base64Data = thumbnail.replace(/^data:image\/\w+;base64,/, '');
	const bufferData = Buffer.from(base64Data, 'base64');

	const filename = `${uuidv4()}.png`;
	const filePath = `images/templates/${filename}`;
	fs.writeFileSync(`public/${filePath}`, bufferData);

	req.body.thumbnail = filename;

	const template = await Template.findByIdAndUpdate(req.params.id, req.body, {
		runValidators: true,
		new: true
	});
	if (!template){
		return next(new AppError('No template found with that id', 404));
	}

	res.status(201).json({
		status: 'success',
		data: {
			doc: template
		}
	})
});

exports.getMines  = catchAsync(async (req, res, next) => {
	const features = new APIFeatures(Template.find({user: req.user.id}), req.query)
			.filter()
			.sort()
			.limitFields()
			.paginate();

		const myTemplates = await features.query;
		const total = await Template.count({user: req.user.id});

		// SEND RESPONSE
		res.status(200).json({
			status: 'success',
			result: myTemplates.length,
			total,
			data: myTemplates
		});
})

exports.getAllTemplates = handlerFactory.getAll(Template);