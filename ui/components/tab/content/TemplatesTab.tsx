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

const TemplatesTab: React.FC<TabContentProps> = ({ filterBy, filterValue }) => {
	const [assets, setAssets] = useState([]);
	const [total, setTotal] = useState(0);
	const [page, setPage] = useState<number>(1);

	const router = useRouter();
	const [cookies] = useCookies(['jwt']);

	useEffect(() => {
		if (!router.isReady || page === parseInt(router.query.page as string) || 1) {
			return;
		}


		setPage(parseInt(router.query.page as string) || 1);
	}, [router.isReady]);

	const [loading, setLoading] = useState(false);

	const fetchData = async (curPage?: number) => {
		setLoading(true);
		const response = await getData(filterBy, filterValue, {
			page: curPage || page,
			cookies,
		});
		setAssets(response.data || []);
		setTotal(response.total);
		setLoading(false);
	};
	useEffect(() => {
		fetchData(1);
	}, [filterBy, filterValue]);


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
						total={total}
						pageSize={6}
						onChangePage={(page, size) => {
							setPage(page);
							fetchData(page, size);
						}}
					/>
				</Box>
			</Flex>
		);
	}

	return <>{loading ? <div>Loading data</div> : Assets}</>;
};

async function getData(filterBy: string, filterValue: string, options: any) {
	try {
		let url: string =
			'http://127.0.0.1:4354/api/v1/templates?sort=-createdAt';
		if (filterBy === 'type') {
			if (filterValue === 'all') {
				url = 'http://127.0.0.1:4354/api/v1/templates';
			}

			if (filterValue === 'mine') {
				url = 'http://127.0.0.1:4354/api/v1/templates/my-templates';
			}
		}

		if (filterBy === 'sort') {
			if (filterValue === 'last_created') {
				url = 'http://127.0.0.1:4354/api/v1/templates?sort=-createdAt';
			}
			if (filterValue === 'last_updated') {
				url = 'http://127.0.0.1:4354/api/v1/templates?sort=-updateAt';
			}
			if (filterValue === 'first_created') {
				url = 'http://127.0.0.1:4354/api/v1/templates?sort=createdAt';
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
		console.log(err);
		toast(err.response.data.message);
	}
}

export default TemplatesTab;
