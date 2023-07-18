import React, {useState, useEffect} from 'react';
import { useCookies } from 'react-cookie';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import axios from 'axios';
import dayjs from 'dayjs';
import relativeTome from 'dayjs/plugin/relativeTime';


import {Flex, Box, Grid, Avatar} from 'theme-ui';
import CustomCard from '../../card/Card';
import { SettingOutlined, EyeOutlined } from '@ant-design/icons';
import { TabContentProps } from './TabContentProps';
import AppEmpty from '../../empty/AppEmpty';
import CustomPagination from '../../pagination/CustomPagination';

dayjs.extend(relativeTome);

const TemplatesTab: React.FC<TabContentProps> = ({ filters, tabKey }) => {
	const [templates, setTemplates] = useState([]);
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
		setTemplates(response.data || []);
		setTotal(response.total);
		setLoading(false);
	};

	// fetch right data when tab is changed
	useEffect(() => {
		if (tabKey !== '3'){
			return;
		}
		
		fetchData(1);
		setPage(1);
	}, [filters]);

	let Templates: React.ReactNode;
	if (!templates || templates.length === 0) {
		Templates = <AppEmpty title='No templates' />;
	} else {
		Templates = (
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
					{templates.map((el, index) => {
						return (
							<Box key={index}>
								<CustomCard
									title={el.name}
									description={el.description}
									imageUrl={`http://127.0.0.1:4354/images/templates/${el.thumbnail}`}
									actions={[
										<EyeOutlined key='view' />,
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

	return <>{loading ? <div>Loading data</div> : Templates}</>;
};

async function getData(filters: any, options: any) {
	try {
		const baseURL = 'http://127.0.0.1:4354/api/v1';
		let apiPath = '/templates';

		if (filters.template_type === 'mines'){
			apiPath = '/templates/mines';
		}
		if (filters.template_type === 'shared'){
			apiPath = '/templates/shared';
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

export default TemplatesTab;
