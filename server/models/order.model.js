const mongoose = require('mongoose');
const validator = require('validator');

const orderSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.ObjectId,
			ref: 'User',
			required: [true, 'An order must have an User'],
		},
		design: {
			type: mongoose.Schema.ObjectId,
			ref: 'Design',
			required: true,
		},
		receiverName: String,
		receiverAddress: String,
		receiverPhone: {
			type: String,
			required: false,
		},
		quantity: {
			type: Number,
			default: 0,
		},
		price: {
			type: Number,
		},
		image: String,

		createdAt: {
			type: Date,
			default: Date.now(),
		},
		updatedAt: {
			type: Date,
			default: Date.now(),
		},
	},
	{
		toJSON: { virtuals: true },
		toObject: { virtuals: true },
	}
);

const Order = mongoose.model('Order', orderSchema);
module.exports = Order;
