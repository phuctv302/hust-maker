import axios from 'axios';
import React, {useEffect, useState} from 'react';
import { toast } from 'react-toastify';

const Designs: React.FC = () => {

	const [designs, setDesigns] = useState([]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		const fetchData = async () => {
			setLoading(true);
			const designs = await getAllDesigns();
			setDesigns(designs);
			console.log(designs);
			setLoading(false);
		}

		fetchData();
	}, []);

	return (
		<div>
			{
				loading ? 
					<div>Loading...</div>
					: 
					designs.map((el, ind) => {
						return <div>
							<a key={ind} href={`/designs/${el.id}`}>{el.name}</a>
						</div>
					})
			}
		</div>
	);
}

async function getAllDesigns(){
	try {
		const url = 'http://127.0.0.1:4354/api/v1/designs';
		const res = await axios.get(url);

		if (res.data.status === 'success'){
			return res.data.data;
		}
	} catch(err){
		toast.error(err.response?.data?.message || 'Error fetching Designs');
	}
}

export default Designs;