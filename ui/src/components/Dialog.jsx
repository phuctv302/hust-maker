import * as React from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import LocalMallIcon from '@mui/icons-material/LocalMall';

import axios from 'axios';

export default function FormDialog({ stripePromise, canvasRef, design }) {
	const [open, setOpen] = React.useState(false);

	const handleClickOpen = () => {
		setOpen(true);
	};

	const handleClose = () => {
		setOpen(false);
	};

	// to get input value
	const nameRef = React.useRef('');
	const addressRef = React.useRef('');
	const contactRef = React.useRef('');
	const quantityRef = React.useRef('');

	const handleContinue = async () => {
		const stripe = await stripePromise;

		const name = nameRef.current.value;
		const address = addressRef.current.value;
		const phone = contactRef.current.value;
		const quantity = quantityRef.current.value;

		// await axios.patch(`http://127.0.0.1:4354/api/v1/designs/${design.id}`, {
		// 	imageExport: canvasRef.current.toDataURL(),
		// });

		// extract the image data from the URL
		const imageURL = canvasRef?.current?.toDataURL({mimeType: 'image/png', quality: 0.2});

		const session = await axios.post(
			`http://127.0.0.1:4354/api/v1/designs/checkout-session/${design.id}?name=${name}&address=${address}&phone=${phone}&quantity=${quantity}`, {image: imageURL}
		);
		await stripe.redirectToCheckout({
			sessionId: session.data.session.id,
		});

		setOpen(false);
	};

	return (
		<div>
			<Button
				size='small'
				startIcon={<LocalMallIcon />}
				variant='contained'
				onClick={handleClickOpen}
			>
				Print product
			</Button>
			<Dialog open={open} onClose={handleClose}>
				<DialogTitle>Shipping details</DialogTitle>
				<DialogContent>
					<img
						src={canvasRef?.current?.toDataURL({mimeType: 'image/jpeg', quality: 0.2})}
						style={{ width: '50%' }}
						alt='product preview'
					/>
					<DialogContentText>
						Please enter exact your information so that we can
						deliver product quickly to you.
					</DialogContentText>
					<TextField
						required
						autoFocus
						margin='dense'
						id='name'
						label='Full name'
						type='text'
						fullWidth
						variant='standard'
						inputRef={nameRef}
					/>
					<TextField
						required
						margin='dense'
						id='contact'
						label='Contact number'
						type='text'
						fullWidth
						variant='standard'
						inputRef={contactRef}
					/>
					<TextField
						required
						margin='dense'
						id='address'
						label='Receive Address'
						type='text'
						fullWidth
						variant='standard'
						inputRef={addressRef}
					/>
					<TextField
						required
						margin='dense'
						id='quantity'
						label='Quantity'
						defaultValue={1}
						type='number'
						fullWidth
						variant='standard'
						inputRef={quantityRef}
					/>
				</DialogContent>
				<DialogActions>
					<Button onClick={handleClose}>Cancel</Button>
					<Button onClick={handleContinue}>Continue</Button>
				</DialogActions>
			</Dialog>
		</div>
	);
}
