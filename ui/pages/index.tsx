/**
 * @brief Home page
 */

import React from 'react';

import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Button } from '@mui/material';
import GeneralLayout from '@layouts/general/GeneralLayout';
import Banner from '@components/banner/Banner';
import PageSection from '@components/section/PageSection';

import ProtectedRoute from '@components/auth/ProtectedRoute';
import { useAppSelector } from '@store/hooks';
import ProtectedPage from '@components/auth/ProtectedPage';

interface indexProps {}

const Home: React.FC<indexProps> = ({}) => {
	const currentUser = useAppSelector((state) => state.app.currentUser);
	if (!currentUser) {
		return <>...</>;
	}

	return (
		<ProtectedPage>
			<GeneralLayout>
				<Banner />

				<PageSection
					title='Popular products'
					api='http://127.0.0.1:4354/api/v1/products'
					imagePath='/images/products'
				/>

				<PageSection
					title='Recent Designs'
					api='http://127.0.0.1:4354/api/v1/designs?sort=-updatedAt'
					imagePath='/images/designs'
				/>

				<PageSection
					title='Hot templates'
					api='http://127.0.0.1:4354/api/v1/templates'
					imagePath='/images/templates'
				/>
			</GeneralLayout>
		</ProtectedPage>
	);
};

export default ProtectedRoute(Home);
