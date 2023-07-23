const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.ObjectId,
			ref: 'User',
			required: [true, 'Template should belong to one user']
		},

		name: {
			type: String,
			default: 'Untitled',
		},
		description: String,
		thumbnail: {
			type: String,
		},
		objects: {
			type: Array,
			default: [],
			validate: {
				validator: function (arr){
					return arr.length > 0
				},
				message: 'Template must contain at least one element'
			}
		},

		isPublic: {
			type: Boolean,
			default: false,
		},
		numUsed: {
			type: Number,
			default: 0
		}
	},
	{
		timestamps: true,
		toJSON: { virtuals: true },
		toObject: { virtuals: true },
	}
);

const Template = mongoose.model('Template', TemplateSchema);
module.exports = Template;