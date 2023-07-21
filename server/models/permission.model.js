const mongoose = require('mongoose');
const crypto = require('crypto');

const PermissionSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.ObjectId,
			required: [true, 'Permission require user'],
			ref: 'User',
		},
		design: {
			type: mongoose.Schema.ObjectId,
			ref: 'Design',
			required: [true, 'Permission require design'],
		},
		type: {
			type: String,
			default: 'view',
			enum: {
				values: ['view', 'edit'],
				message: 'Permission is view or edit',
			},
		},
		status: {
			type: String,
			default: 'pending',
			enum: {
				values: ['pending', 'accepted'],
				message: 'Permission status is either pending or accepted',
			},
		},
		token: String,
	},
	{
		timestamps: true,
		toJSON: { virtuals: true },
		toObject: { virtuals: true },
	}
);

// prevent duplicate permission
PermissionSchema.index({design: 1, user: 1}, {unique: true});



PermissionSchema.pre('save', function (next) {
	if (!this.isNew) {
		return next();
	}
	// because user need to confirm permission => status is always pending when create
	this.status = 'pending';

	next();
});


const Permission = mongoose.model('Permission', PermissionSchema);
module.exports = Permission;
