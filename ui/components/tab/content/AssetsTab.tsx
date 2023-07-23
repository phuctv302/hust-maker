import React, {useState, useEffect} from 'react';
import { useCookies } from 'react-cookie';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import axios from 'axios';
import dayjs from 'dayjs';
import relativeTome from 'dayjs/plugin/relativeTime';


import {Flex, Box, Grid} from 'theme-ui';
import CustomCard from '../../card/Card';
import { SettingOutlined, EyeOutlined } from '@ant-design/icons';
import { TabContentProps } from './TabContentProps';
import AppEmpty from '../../empty/AppEmpty';
import CustomPagination from '../../pagination/CustomPagination';
import { Pagination } from 'antd';

dayjs.extend(relativeTome);

const AssetsTab: React.FC<TabContentProps> = ({ filters, tabKey }) => {
	const [assets, setAssets] = useState([]);
	const [total, setTotal] = useState(0);
	const [page, setPage] = useState<number>(1);
	const [loading, setLoading] = useState(false);

	const [cookies] = useCookies(['jwt']);

	const fetchData = async (curPage?: number) => {
		setLoading(true);
		const response = await getData(filters, {
			page: curPage || page,
			cookies,
		});
		setAssets(response.data || []);
		setTotal(response.total);
		setLoading(false);
	};

	// fetch right data when tab is changed
	useEffect(() => {
		if (tabKey !== '2'){
			return;
		}
		
		fetchData(1);
		setPage(1);
	}, [filters]);


	let Assets: React.ReactNode;
	if (!assets) {
		Assets = <AppEmpty title='No asset' />;
	} else {
		Assets = (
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
					{assets.map((el, index) => {
						return (
							<Box key={index}>
								<CustomCard
									title={el.url}
									description={`Image - Uploaded ${dayjs().to(dayjs(el.createdAt))}`}
									imageUrl={`http://127.0.0.1:4354/images/image.assets/${el.url}`}
									actions={[
										<EyeOutlined key='view' />,
										<SettingOutlined key='setting' />,
									]}
								/>
							</Box>
						);
					})}
				</Grid>

				<Box>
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

	return <>{loading ? <div>Loading data</div> : Assets}</>;
};
async function getData(filters: any, options: any) {
	try {
		const baseURL = 'http://127.0.0.1:4354/api/v1';
		let apiPath = '/imageassets';

		if (filters.project_template_type === 'mines'){
			apiPath = '/imageassets/mines'
		}
		if (filters.project_template_type === 'shared'){
			apiPath = '/imageassets/shared';
		}

		if (filters.sort === 'last_created'){
			apiPath += '?sort=-createdAt'
		}

		if (filters.sort === 'last_updated'){
			apiPath += '?sort=-updatedAt'
		}

		if (filters.sort === 'first_created'){
			apiPath += '?sort=createdAt'
		}

		const url = baseURL + apiPath;

		const res = await axios.get(url, {
			params: { page: options.page, limit: 2 },
			headers: {
				Authorization: `Bearer ${options.cookies.jwt}`,
			},
		});

		if (res.data.status === 'success') {
			return res.data;
		}
	} catch (err) {
		console.log(err);
		toast(err.response.data.message);
	}
}

export default AssetsTab;
