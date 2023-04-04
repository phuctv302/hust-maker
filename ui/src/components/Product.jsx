import React from 'react';
import { redirect } from 'react-router-dom';

import './Product.css';
import axios from 'axios';

export default function Product(props){
	const handleOnClick = async () => {
		const res = await axios.post('http://127.0.0.1:4354/api/v1/designs', {
			name: 'Untitle',
			productId: props.id
		});
		document.location.href = `/designs/${res.data.data.id}`;
	}

	return (
		<div className='product' onClick={handleOnClick}>
			<div className='inner'>
				<img src={props.src} alt={props.name || 'product'} />
			</div>
		</div>
	);
}