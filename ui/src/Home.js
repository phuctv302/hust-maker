import React from 'react';

import Product from './components/Product';

import './Home.css';
import axios from 'axios';

export default function Home(){
	const [loading, setLoading] = React.useState(false);
	const [products, setProducts] = React.useState([]);

	React.useEffect(() => {
		const getProducts = async () => {
			setLoading(true);

			const res = await axios.get(`http://127.0.0.1:4354/api/v1/products`);
			setProducts(res.data.data);

			setLoading(false);
		}

		getProducts();
	}, []);

	console.log(products);

	return (
		<div className='product-container'>
			{loading ? (<h4>Loading ...</h4>) : products.map(el => <Product id={el.id} src={el.image} name={el.name} />)}
		</div>
	);
}