import React from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Button } from '@mui/material';
import GeneralLayout from '../layouts/general/GeneralLayout';
import Banner from '../components/banner/Banner';
import PageSection from '../components/section/PageSection';

interface indexProps {}

const Home: React.FC<indexProps> = ({}) => {
	return (
		<GeneralLayout>
			<Banner />

			<PageSection
				title='Popular products'
				action={
					<Button
						variant='text'
						endIcon={<ArrowForwardIcon />}
						sx={{ textTransform: 'capitalize' }}
					>
						View all
					</Button>
				}
				api='http://127.0.0.1:4354/api/v1/products'
				imagePath='/images/products'
			/>

			<PageSection
				title='Recent Designs'
				action={
					<Button
						variant='text'
						endIcon={<ArrowForwardIcon />}
						sx={{ textTransform: 'capitalize' }}
					>
						View all
					</Button>
				}
				api='http://127.0.0.1:4354/api/v1/designs?sort=-updatedAt'
				imagePath='/images/designs'
			/>
		</GeneralLayout>
	);
};

export default Home;
