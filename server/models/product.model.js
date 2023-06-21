const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, 'Please enter product name!'],
			trim: true,
			unique: [true, 'Duplicate product name']
		},
		image: String,

	},
	{
		timestamps: true,
		toJSON: { virtuals: true },
		toObject: { virtuals: true },
	}
);

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
