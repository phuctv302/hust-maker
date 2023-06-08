const mongoose = require('mongoose');

const TemplateSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			default: 'Untitled',
		},
		thumbnail: {
			type: String,
			required: [true, 'Template must have a thumbnail to display']
		},
		description: String,
		metadata: {
			type: Array,
			validate: {
				validator: function (arr){
					return arr.length > 0
				},
				message: 'Template must contain at least one element'
			}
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