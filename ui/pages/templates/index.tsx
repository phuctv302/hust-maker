import axios from 'axios';
import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';

// antd
import { Button as AntdButton } from 'antd';
import { Typography, Card } from 'antd';

// mui
import { Button } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

import AddIcon from '@mui/icons-material/Add';

import { Flex, Box, Grid } from 'theme-ui';
import GeneralLayout from '@layouts/general/GeneralLayout';
import PageSection from '@components/section/PageSection';
import ProtectedRoute from '@components/auth/ProtectedRoute';
import InfiniteCard from '@components/card/InfiniteCard';
import { getTemplates } from 'services/dbhandler';
import Filters from '@components/filter/TemplateFilter';
import AppEmpty from '@components/empty/AppEmpty';
import { fetchAuthData } from 'services/dbhandler';

const { Title } = Typography;

const Templates: React.FC = () => {
	const [templates, setTemplates] = useState([]);
	const [page, setPage] = useState(1);
	const [filters, setFilters] = useState({ template_type: null, template_sort: null });

	const handleChangeFilters = (filters: any) => {
		setFilters(filters);
	};

	const fetchData = async (curPage?: number) => {
		if (!curPage) {
			curPage = page;
		}

		let url = `http://localhost:4354/api/v1/templates`;
		if (filters.template_type === 'mines') {
			url += '/mines';
		}
		if (filters.template_type === 'shared') {
			url += '/shared';
		}

		if (filters.template_sort === 'trend') {
			url += '?sort=-numUsed';
		}
		if (filters.template_sort === 'last_updated') {
			url += '?sort=-updatedAt';
		}
		if (filters.template_sort === 'last_created') {
			url += '?sort=-createdAt';
		}
		if (filters.template_sort === 'first_updated') {
			url += '?sort=updatedAt';
		}

		const newTemplates = await fetchAuthData(url, 'get', { limit: 7, page }, null, (err) =>
			toast.error('Error fetching templates')
		);

		if (page > 1) {
			setTemplates((prev) => [...prev, ...newTemplates]);
		} else {
			setTemplates([...newTemplates]);
		}
	};

	useEffect(() => {
		fetchData();
	}, [page]);

	useEffect(() => {
		fetchData(1);
		setPage(1);
	}, [filters]);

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

			<Box padding='20px 0'>
				<Filters onChange={handleChangeFilters} />
			</Box>

			{!templates || templates.length === 0 ? (
				<AppEmpty title='No template' />
			) : (
				<Grid paddingTop={20} sx={{ gridTemplateColumns: 'repeat(3,1fr)', columnGap: 30, rowGap: 30 }}>
					{templates.map((el, index) => (
						<InfiniteCard
							key={index}
							title={el.name}
							href={`/templates/${el.id}`}
							imageUrl={`http://localhost:4354/images/templates/${el.thumbnail}`}
							isLast={index === templates.length - 1}
							newLimit={() => setPage(page + 1)}
						/>
					))}
				</Grid>
			)}
		</GeneralLayout>
	);
};

async function getData() {}

export default ProtectedRoute(Templates);
