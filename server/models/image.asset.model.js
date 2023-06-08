const mongoose = require('mongoose');

const ImageAssetSchema = new mongoose.Schema(
	{
		userId: {
			type: mongoose.Schema.ObjectId,
			ref: 'User',
			required: true
		},
		url: {
			type: String,
			required: true
		}
	},
	{
		toJSON: { virtuals: true },
		toObject: { virtuals: true },
		timestamps: true
	}
);

const ImageAsset = mongoose.model('ImageAsset', ImageAssetSchema);
module.exports = ImageAsset;