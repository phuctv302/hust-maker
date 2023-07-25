const express = require('express');
// const stripe = require('stripe')(
// 	'sk_test_51JwyYkJ8FJNSI7ayUrJoF2N7oNBCoAcjwGNowRBKh5PQXMCFdLVCn5bmmL95SKM6GOKPUr2kiGZzWqvYlI9rURHt00rxLJ6Zqa'
// );

const permissionRouter = require('./design.permission.routes');
const designController = require('../controllers/design.controller');
const authController = require('../controllers/auth.controller');

const router = express.Router({mergeParams: true});

router.use('/:designId/permissions', permissionRouter);

router.use(authController.protect);


router.get('/mines/search', designController.searchMines);
router.get('/mines', designController.getMyDesigns);
router.get('/shared', designController.getSharedDesigns);

router
	.route('/')
	.get(designController.getAllDesigns)
	.post(designController.createDesign);
router
	.route('/:id')
	.get(designController.getDesign)
	.patch(designController.updateDesign)
	.delete(designController.deleteDesign);

// router.post('/checkout-session/:designId', async (req, res, next) => {
// 	const {name, address, phone, quantity} = req.query;
// 	const {image} = req.body;
// 	console.log(image);
// 	const design = await Design.findById(req.params.designId);
// 	if (!design){
// 		return next(new AppError('No design found', 404));
// 	}

// 	const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
// 	const bufferData = Buffer.from(base64Data, 'base64');

// 	const filename = `${slug(design.name)}.${Date.now()}.png`;
// 	const file_path = `images/orders/${filename}`;
// 	fs.writeFileSync(`public/${file_path}`, bufferData);

// 	// create checkout session
// 	const session = await stripe.checkout.sessions.create({
// 		payment_method_types: ['card'],
// 		success_url: `${req.protocol}://127.0.0.1:3000/orders?name=${name}&address=${address}&phone=${phone}&quantity=${quantity}&image=${file_path}`,
// 		cancel_url: `${req.protocol}://127.0.0.1:3000/`,
// 		customer_email: 'phuctanki323232@gmail.com',
// 		client_reference_id: req.params.designId,

// 		line_items: [
// 			{
// 				name: design.name,
// 				images: [`http://127.0.0.1:4354/${file_path}`],
// 				amount: design.product.price,
// 				currency: 'vnd',
// 				quantity: quantity,
// 			},
// 		],
// 	});

// 	res.status(200).json({
// 		status: 'success',
// 		session,
// 	});
// });

module.exports = router;
