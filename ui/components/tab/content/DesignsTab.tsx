import React, { useState, useEffect } from 'react';
import { useCookies } from 'react-cookie';
import axios from 'axios';
import { toast } from 'react-toastify';

import { EditOutlined, SettingOutlined } from '@ant-design/icons';
import { Flex, Box, Grid } from 'theme-ui';
import { Avatar, Pagination } from 'antd';

import AppEmpty from '../../empty/AppEmpty';
import CustomCard from '../../card/Card';

import { TabContentProps } from './TabContentProps';
import { getAuthTokenFromCookie } from '../../../utils/cookie';
import { useAppSelector } from '../../../store/hooks';

const DesignsTab: React.FC<TabContentProps> = ({ filters, tabKey }) => {
	const [designs, setDesigns] = useState([]);
	const [total, setTotal] = useState(0);
	const [page, setPage] = useState<number>(1);
	const [loading, setLoading] = useState(false);

	const currentUser = useAppSelector((state) => state.app.currentUser);

	const fetchData = async (curPage?: number) => {
		setLoading(true);
		const response = await getData(filters, {
			page: curPage || page,
		});
		setDesigns(response.data || []);
		setTotal(response.total);
		setLoading(false);
	};

	// fetch right data when tab is changed
	useEffect(() => {
		if (tabKey !== '1') {
			return;
		}

		fetchData(1);
		setPage(1);
	}, [filters]);

	let Designs: React.ReactNode;
	if (!designs) {
		Designs = <AppEmpty title='No designs' />;
	} else {
		Designs = (
			<Flex
				sx={{
					alignItems: 'center',
					flexDirection: 'column',
					rowGap: 30,
				}}
			>
				<Grid sx={{ gridTemplateColumns: '1fr 1fr 1fr', width: '100%' }}>
					{designs.map((el, index) => {
						return (
							<Box key={index}>
								<CustomCard
									href={`http://localhost:3000/designs/${el.id}`}
									title={el.name}
									description={el.description}
									imageUrl={
										el.thumbnail
											? `http://127.0.0.1:4354/images/designs/${el.thumbnail}`
											: `http://127.0.0.1:4354/images/products/${el.product.image}`
									}
									actions={[<EditOutlined key='edit' />, <SettingOutlined key='setting' />]}
									avatar={<Avatar src={`http://localhost:4354/images/users/${currentUser?.image}`} />}
								/>
							</Box>
						);
					})}
				</Grid>

				<Box padding='20px 0'>
					<Pagination
						current={page}
						total={total}
						pageSize={2}
						onChange={(page, size) => {
							setPage(page);
							fetchData(page);
						}}
					/>
				</Box>
			</Flex>
		);
	}

	return <>{loading ? <div>Loading data</div> : Designs}</>;
};

async function getData(filters: any, options: { page: number }) {
	try {
		const token = getAuthTokenFromCookie();

		const baseURL = 'http://127.0.0.1:4354/api/v1';
		let apiPath = '/designs/mines';

		if (filters.type === 'mines') {
			apiPath = '/designs/mines';
		}
		if (filters.type === 'shared') {
			apiPath = '/designs/shared';
		}

		if (filters.category !== 'all' && filters.category) {
			apiPath = `/categories/${filters.category}` + apiPath;
		}

		if (filters.sort === 'last_created') {
			apiPath += '?sort=-createdAt';
		}

		if (filters.sort === 'last_updated') {
			apiPath += '?sort=-updatedAt';
		}

		if (filters.sort === 'first_created') {
			apiPath += '?sort=createdAt';
		}

		const url = baseURL + apiPath;

		const res = await axios.get(url, {
			params: { page: options.page, limit: 2 },
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});

		if (res.data.status === 'success') {
			return res.data;
		}
	} catch (err) {
		toast.error(err.response?.data?.message || 'Error fetching Designs');
	}
}

export default DesignsTab;
