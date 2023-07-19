import React, {useEffect, useState} from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import {toast} from 'react-toastify';
import ProtectedRoute from '../../components/auth/ProtectedRoute';

const Products: React.FC = () => {
	const router = useRouter();

	const [isLoading, setIsLoading] = useState(false);
	const [products, setProducts] = useState([]);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);

			try {
				const url = 'http://127.0.0.1:4354/api/v1/products';
				const res = await axios.get(url);

				if (res.data.status === 'success'){
					setProducts(res.data.data);
					setIsLoading(false);
				}
			} catch(err){
				toast.error(err.response?.data?.message);
			}
		}
		fetchData();
	}, []);

	const onClickProduct = async (productId: string) => {
		const url = 'http://127.0.0.1:4354/api/v1/designs';
		try {
			const res = await axios.post(url, {
				productId,
				name: 'Untitled'
			});

			if (res.data.status === 'success'){
				router.push(`/designs/${res.data.data.id}`);
			}
		} catch (err){
			toast.error(err.response?.data?.message || err);
		}
	}

	return (
		<>
			<h1>List of Products</h1>
			{isLoading ? <div>Loading</div> : 
				products.map((el, ind) => {
					return (
						<div key={ind} onClick={(e) => onClickProduct(el.id)} style={{display: 'inline-block', margin: '30px', cursor: 'pointer'}}>
							<div>{el.name}</div>
							<img src={`http://127.0.0.1:4354/images/products/${el.image}`} alt={el.name} height={200}/>
						</div>
					)
				})
			}
		</>
	);
}

export default ProtectedRoute(Products);