const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const userSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, 'Please provide your name!'],
			trim: true,
		},
		phone: {
			type: String,
			required: false,
			validate: {
				validator: function (val) {
					return validator.isMobilePhone(val, 'vi-VN');
				},
				message: '{VALUE} is not a valid Vietnam phone number',
			},
			unique: true,
		},
		image: {
			type: String,
			default: 'default.jpg'
		},
		email: {
			type: String,
			required: [true, 'Please provide your email!'],
			validate: [validator.isEmail, 'Please provide a valid email!'],
			unique: true,
			lowercase: true,
		},
		role: {
			type: String,
			enum: ['admin', 'user'],
			default: 'user',
		},
		password: {
			type: String,
			select: false
		},

		oauthProvider: { type: String }, // Store the OAuth provider name (e.g., Google, Facebook, etc.)
		oauthProviderId: { type: String }, // Store the ID associated with the user on the OAuth provider
		accessToken: { type: String },
	},
	{
		toJSON: { virtuals: true },
		toObject: { virtuals: true },
	}
);

/**
 * DOCUMENT MIDDLEWARE
 */
// ENCRYPT PASSWORD BEFORE SAVING TO DB
userSchema.pre('save', async function (next) {
	// Only run if password is modified
	if (!this.isModified('password')) return next();

	// Hash the password with cost of 12
	this.password = await bcrypt.hash(this.password, 12);

	// Delete passwordConfirm
	this.passwordConfirm = undefined;

	next();
});

// INSTANCE METHOD: Check password to login
userSchema.methods.correctPassword = async function (
	candidatePassword,
	userPassword
) {
	return await bcrypt.compare(candidatePassword, userPassword);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
