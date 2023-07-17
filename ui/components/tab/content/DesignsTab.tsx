import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useCookies } from 'react-cookie';
import axios from 'axios';
import { toast } from 'react-toastify';

import { EditOutlined, SettingOutlined } from '@ant-design/icons';
import { Flex, Box, Grid } from 'theme-ui';
import { Avatar } from 'antd';

import CustomPagination from '../../pagination/CustomPagination';
import AppEmpty from '../../empty/AppEmpty';
import CustomCard from '../../card/Card';

import { TabContentProps } from './TabContentProps';


const DesignsTab: React.FC<TabContentProps> = ({ filterBy, filterValue }) => {
	const [designs, setDesigns] = useState([]);
	const [total, setTotal] = useState(0);

	const [page, setPage] = useState<number>(1);

	const router = useRouter();
	const [cookies] = useCookies(['jwt']);

	useEffect(() => {
		if (!router.isReady) {
			return;
		}

		setPage(parseInt(router.query.page as string) || 1);
	}, [router.isReady]);

	const [loading, setLoading] = useState(false);

	const fetchData = async () => {
		setLoading(true);
		const response = await getData(filterBy, filterValue, {
			page,
			cookies,
		});
		setDesigns(response.data || []);
		setTotal(response.total);
		setLoading(false);
	};
	useEffect(() => {
		fetchData();
	}, [filterBy, filterValue, page]);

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
				<Grid
					sx={{ gridTemplateColumns: '1fr 1fr 1fr', width: '100%' }}
				>
					{designs.map((el, index) => {
						return (
							<Box key={index}>
								<CustomCard
									title={el.name}
									description={el.description}
									imageUrl={`http://127.0.0.1:4354/images/designs/${el.thumbnail}`}
									actions={[
										<EditOutlined key='edit' />,
										<SettingOutlined key='setting' />,
									]}
									avatar={
										<Avatar src='https://scontent.fhan14-3.fna.fbcdn.net/v/t39.30808-6/345439918_2774576999351849_7814920696261316273_n.jpg?_nc_cat=111&cb=99be929b-3346023f&ccb=1-7&_nc_sid=09cbfe&_nc_ohc=UKKLsYxmbRcAX_-aAsj&_nc_ht=scontent.fhan14-3.fna&oh=00_AfByzJLRNa1hKEc4oHFgj2AkXhMA_KPBlpVAq0hUy27dFA&oe=64B56C2F' />
									}
								/>
							</Box>
						);
					})}
				</Grid>

				<Box>
					<CustomPagination
						total={total}
						pageSize={6}
						onChangePage={(page, size) => {
							setPage(page);
						}}
					/>
				</Box>
			</Flex>
		);
	}

	return <>{loading ? <div>Loading data</div> : Designs}</>;
};

async function getData(filterBy: string, filterValue: string, options: any) {
	try {
		let url: string =
			'http://127.0.0.1:4354/api/v1/designs?sort=-createdAt';
		if (filterBy === 'type') {
			if (filterValue === 'all') {
				url = 'http://127.0.0.1:4354/api/v1/designs';
			}

			if (filterValue === 'mine') {
				url = 'http://127.0.0.1:4354/api/v1/designs/my-designs';
			}
		}

		if (filterBy === 'sort') {
			if (filterValue === 'last_created') {
				url = 'http://127.0.0.1:4354/api/v1/designs?sort=-createdAt';
			}
			if (filterValue === 'last_updated') {
				url = 'http://127.0.0.1:4354/api/v1/designs?sort=-updateAt';
			}
		}

		const res = await axios.get(url, {
			params: { page: options.page, limit: 6 },
			headers: {
				Authorization: `Bearer ${options.cookies.jwt}`,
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
