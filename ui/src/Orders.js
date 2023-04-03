import React from 'react';
import { Layout } from 'antd';
import ShapeLineIcon from '@mui/icons-material/ShapeLine'; // app logo
import HomeIcon from '@mui/icons-material/Home';
import Button from '@mui/material/Button';
import axios from 'axios';
import { redirect, useSearchParams } from 'react-router-dom';

import Card from './components/Card';

import orders from './fake.data/orders';

const { Header, Content } = Layout;

export default function Orders() {
	const search = window.location.search;
	const params = new URLSearchParams(search);

	const [loading, setLoading] = React.useState(false);
	const [orders, setOrders] = React.useState([]);

	const [searchParams, setSearchParams] = useSearchParams();

	React.useEffect(() => {
		const getDesign = async () => {
			setLoading(true);

			const res = await axios.get(
				`http://127.0.0.1:4354/api/v1/orders/`
			);
			setOrders(res.data.data);

			setLoading(false);
		};
		getDesign();
	}, []);

	React.useEffect(() => {
		const createOrder = async() => {

			setLoading(true);

			const name = params.get('name');
			const address = params.get('address');
			const phone = params.get('phone');
			const quantity = params.get('quantity');
			const image = params.get('image');

			console.log(image);

			if (name && address && phone && image){
				const design = await axios(`http://127.0.0.1:4354/api/v1/designs/6402b8a69c9ec231540921fd`);

				await axios.post('http://127.0.0.1:4354/api/v1/orders/', {
					user: '64033a589a4a8869e44decb2',
					design: '6402b8a69c9ec231540921fd',
					receiverName: name,
					receiverAddress: address,
					receiverPhone: phone,
					quantity: quantity,
					price: design?.product?.price || 90000,
					image: image,
				})
			}

			setLoading(false);

			redirect('/orders');
			searchParams.delete('name');
			searchParams.delete('address');
			searchParams.delete('phone');
			searchParams.delete('quantity');
			searchParams.delete('image');

			// 👇️ update state after
			setSearchParams(searchParams);
		}

		createOrder();
	}, []);

	return (
		<Layout>
			<Header
				className='site-header'
				style={{
					position: 'sticky',
					top: 0,
					zIndex: 1,
					width: '100%',
					minHeight: '50px',
					maxHeight: '50px',
				}}
			>
				<div
					className='header-section left'
					style={{ height: 'inherit' }}
				>
					<ShapeLineIcon
						color='primary'
						fontSize='large'
						className='logo'
					/>
					<Button
						size='small'
						startIcon={<HomeIcon />}
						variant='contained'
						href='/'
					>
						Home
					</Button>
				</div>
			</Header>

			<Content className='site-layout' style={{ padding: '0 50px' }}>
				<div
					style={{
						padding: 24,
						background: '#fff',
						minHeight: 'calc(100vh - 50px)',
						maxHeight: 'calc(100vh - 50px)',
						overflow: 'auto',
					}}
				>
					<div style={{
						display: 'grid',
					gridTemplateColumns: 'auto auto auto' 
					}}>
						{orders.map((el) => (
							<Card order={el} />
						))}
					</div>
				</div>
			</Content>
		</Layout>
	);
}
