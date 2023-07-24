const mongoose = require('mongoose');

const defaultPreviews = require('../data/default.previews');

const designSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			default: 'Untitled',
			required: [true, 'Please provide your name!'],
			trim: true,
		},
		user: {
			type: mongoose.Schema.ObjectId,
			ref: 'User',
			required: true
		},
		product: Object,
		elements: {
			type: [Object],
			default: []
		},
		
		thumbnail: String,
	},
	{
		timestamps: true,
		toJSON: { virtuals: true },
		toObject: { virtuals: true },
	}
);

designSchema.pre('save', function(next){
	if (!this.isNew){
		return next();
	}

	this.previews = defaultPreviews;
	next();
});

const Design = mongoose.model('Design', designSchema);
module.exports = Design;
