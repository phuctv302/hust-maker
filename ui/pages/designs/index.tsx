import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Flex } from 'theme-ui';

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
		};

		fetchData();
	}, []);

	return (
		<Flex sx={{padding: 50, flex: 1, rowGap: 20, columnGap: 20, flexWrap: 'wrap'}}>
			{loading ? (
				<div>Loading...</div>
			) : (
				designs.map((el, ind) => {
					return (
						<Card sx={{maxWidth: 345 }}>
							<CardMedia
								sx={{ height: 140 }}
								image={`http://127.0.0.1:4354/images/designs/${el.thumbnail}`}
								title='green iguana'
							/>
							<CardContent>
								<Typography
									gutterBottom
									variant='h5'
									component='div'
								>
									<a href={`designs/${el.id}`}>
										{el.name}
									</a>
								</Typography>
								<Typography
									variant='body2'
									color='text.secondary'
								>
									{el.description}
								</Typography>
							</CardContent>
						</Card>
					);
				})
			)}
		</Flex>
	);
};

async function getAllDesigns() {
	try {
		const url = 'http://127.0.0.1:4354/api/v1/designs';
		const res = await axios.get(url);

		if (res.data.status === 'success') {
			return res.data.data;
		}
	} catch (err) {
		toast.error(err.response?.data?.message || 'Error fetching Designs');
	}
}

export default Designs;
