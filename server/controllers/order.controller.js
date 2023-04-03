const fs = require('fs');
const path = require('path');

const Order = require('../models/order.model');
const catchAsync = require('../utils/catch.async');
const factory = require('./handler.factory');

exports.createOrder = catchAsync(async(req, res, next)=> {
	const new_order = await Order.create(req.body);

	res.status(201).json({
		status: 'success',
		data: {
			doc: new_order
		}
	});
});
exports.getOrder = factory.getOne(Order);
exports.getAllOrders = factory.getAll(Order);
exports.updateOrder = factory.updateOne(Order);
exports.deleteOrder = factory.deleteOne(Order);