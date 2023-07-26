const mongoose = require('mongoose');
const Product = require('./product.model');
const AppError = require('../utils/app.error');

const designSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			default: 'Untitled',
			required: [true, 'Please provide your name!'],
			trim: true,
		},
		description: {
			type: String,
			trim: true,
		},
		user: {
			type: mongoose.Schema.ObjectId,
			ref: 'User',
			required: true
		},
		product: {
			type: mongoose.Schema.ObjectId,
			ref: 'Product',
			required: [true, 'A design should belong to a product']
		},
		product_export: Object,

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

designSchema.index({name: 'text'});

// middleware on CREATING new design
designSchema.pre('save', async function(next){
	if (!this.isNew){
		return next();
	}

	const product = await Product.findById(this.product);
	if (!product){
		return next(new AppError('No product found with that id', 404));
	}

	product.numDesigns += 1;
	await product.save();
	
	next();
});

const Design = mongoose.model('Design', designSchema);
module.exports = Design;
