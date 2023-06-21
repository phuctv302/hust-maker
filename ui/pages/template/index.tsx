import axios from 'axios';
import React, {useEffect, useState} from 'react';
import { toast } from 'react-toastify';

const Templates: React.FC = () => {

	const [templates, setTemplates] = useState([]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		const fetchData = async () => {
			setLoading(true);
			const templates = await getAllTemplates();
			setTemplates(templates);
			console.log(templates);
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
					templates.map((el, ind) => {
						return <div>
							<a key={ind} href={`/templates/${el.id}`}>{el.name}</a>
						</div>
					})
			}
		</div>
	);
}

async function getAllTemplates(){
	try {
		const url = 'http://127.0.0.1:4354/api/v1/templates';
		const res = await axios.get(url);

		if (res.data.status === 'success'){
			return res.data.data;
		}
	} catch(err){
		toast.error(err.response?.data?.message || 'Error fetching Template');
	}
}

export default Templates;