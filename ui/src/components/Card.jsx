import React from 'react';

import { Card } from 'antd';

import image from '../fake.data/image';

import './Card.css';

export default function OrderCard({order}) {
	console.log(order.image)
	return (
		<Card className='order-card' style={{width: 400}}>
			<div className='product-img'>
				<img src={`http://127.0.0.1:4354/${order.image}`} alt='product' />
			</div>

			<div className='content'>
				<div className='user'>
					<div className='fullname'>{order.receiverName}</div>
					<div className='phone'>{order.receiverPhone}</div>
					<div className='address'>{order.receiverAddress}</div>
				</div>

				<div className='more'>
					<div className='quantity'>Quantity: {order.quantity}</div>
					<div className='price'>{order.price}</div>
				</div>
			</div>
		</Card>
	);
}
