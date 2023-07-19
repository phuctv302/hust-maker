import axios from 'axios';
import React from 'react';
import { toast } from 'react-toastify';

// antd
import { Button as AntdButton } from 'antd';
import {  Typography, Card } from 'antd';

// mui
import { Button } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import AddIcon from '@mui/icons-material/Add';

import { Flex, Box } from 'theme-ui';
import GeneralLayout from '../../layouts/general/GeneralLayout';
import PageSection from '../../components/section/PageSection';
import ProtectedRoute from '../../components/auth/ProtectedRoute';

const { Title } = Typography;

const Templates: React.FC = () => {
	return (
		<GeneralLayout>
			<Flex
				sx={{
					alignItems: 'center',
					justifyContent: 'space-between',
				}}
			>
				<Box>
					<Title>Templates</Title>
				</Box>

				<Box>
					<AntdButton
						style={{
							background: '#f5f5f5',
							fontWeight: 500,
						}}
						size='large'
						icon={<AddIcon />}
					>
						Add new
					</AntdButton>
				</Box>
			</Flex>

			<Box>
				<PageSection
					title='Popular templates'
					action={
						<Button
							variant='text'
							endIcon={<ArrowForwardIcon />}
							sx={{ textTransform: 'capitalize' }}
						>
							View all
						</Button>
					}
					api='http://127.0.0.1:4354/api/v1/templates'
					imagePath='/images/templates'
				/>
			</Box>

			<Box>
				<PageSection
					title='Your recent templates'
					action={
						<Button
							variant='text'
							endIcon={<ArrowForwardIcon />}
							sx={{ textTransform: 'capitalize' }}
						>
							View all
						</Button>
					}
					api='http://127.0.0.1:4354/api/v1/templates?sort=-updatedAt'
					imagePath='/images/templates'
				/>
			</Box>

			<Box>
				<PageSection
					title='Shared Templates'
					action={
						<Button
							variant='text'
							endIcon={<ArrowForwardIcon />}
							sx={{ textTransform: 'capitalize' }}
						>
							View all
						</Button>
					}
					api='http://127.0.0.1:4354/api/v1/templates'
					imagePath='/images/templates'
				/>
			</Box>
		</GeneralLayout>
	);
};

async function getAllDesigns() {
	try {
		const url = 'http://127.0.0.1:4354/api/v1/templates';
		const res = await axios.get(url);

		if (res.data.status === 'success') {
			return res.data.data;
		}
	} catch (err) {
		toast.error(err.response?.data?.message || 'Error fetching Templates');
	}
}

export default ProtectedRoute(Templates);
