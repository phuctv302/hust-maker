import axios from 'axios';
import React, { ReactNode, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import styled from '@emotion/styled';
import Link from 'next/link';
import ReactCSS from 'reactcss';
import logo from './logo.svg';

// antd
import { Button } from 'antd';
import {
	EditOutlined,
	SettingOutlined,
	HomeOutlined,
	ProjectOutlined,
	AntDesignOutlined,
	SearchOutlined,
} from '@ant-design/icons';
import type { MenuProps, SelectProps } from 'antd';
import { Avatar, Typography, Tabs, Card, Input } from 'antd';
import { Breadcrumb, Layout, Menu, theme } from 'antd';

// mui
import Select, { SelectChangeEvent } from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import CategoryIcon from '@mui/icons-material/Category';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ImportExportIcon from '@mui/icons-material/ImportExport';
import AddIcon from '@mui/icons-material/Add';
import NotificationsIcon from '@mui/icons-material/Notifications';

import { Flex, Box, Grid } from 'theme-ui';
import GeneralLayout from '../../layouts/general/GeneralLayout';

const { Header, Content, Sider } = Layout;
const { Text, Title } = Typography;
const { Meta } = Card;

// MENU
const items1: MenuProps['items'] = ['1', '2', '3'].map((key) => ({
	key,
	label: `nav ${key}`,
}));

type MenuItem = Required<MenuProps>['items'][number];
function getItem(
	label: React.ReactNode,
	key: React.Key,
	icon?: React.ReactNode
): MenuItem {
	return {
		key,
		icon,
		label,
	} as MenuItem;
}

const items: MenuItem[] = [
	getItem('Home', '1', <HomeOutlined />),
	getItem('Projects', '2', <ProjectOutlined />),
	getItem('Templates', '3', <AntDesignOutlined />),
];

// CUSTOM SIDER
const CustomSider = styled(Sider)`
	'&.ant-layout-sider-trigger': {
		background: #000 !important;
	}
`;

// TABS
export function TestCard({ design }) {
	return (
		<Card
			style={{ width: 300, overflow: 'hidden' }}
			size='small'
			cover={
				<Link href={`/designs/${design.id}`}>
					<Flex
						padding={10}
						backgroundColor='#f5f5f5'
						sx={{
							alignItems: 'center',
							justifyContent: 'center',
							height: '200px',
						}}
					>
						<img
							style={{
								objectFit: 'contain',
								maxWidth: '100%',
								maxHeight: '100%',
							}}
							alt='example'
							src={`http://127.0.0.1:4354/images/designs/${design.thumbnail}`}
						/>
					</Flex>
				</Link>
			}
			actions={[
				<EditOutlined key='edit' />,
				<SettingOutlined key='setting' />,
			]}
			hoverable
		>
			<Meta
				avatar={
					<Avatar src='https://scontent.fhan14-3.fna.fbcdn.net/v/t39.30808-6/345439918_2774576999351849_7814920696261316273_n.jpg?_nc_cat=111&cb=99be929b-3346023f&ccb=1-7&_nc_sid=09cbfe&_nc_ohc=UKKLsYxmbRcAX_-aAsj&_nc_ht=scontent.fhan14-3.fna&oh=00_AfByzJLRNa1hKEc4oHFgj2AkXhMA_KPBlpVAq0hUy27dFA&oe=64B56C2F' />
				}
				title={
					<Text ellipsis editable>
						{design.name}
					</Text>
				}
				description={
					<Typography.Paragraph ellipsis>
						{design.description || design.name}
					</Typography.Paragraph>
				}
			/>
		</Card>
	);
}

export function TabContent() {
	const [designs, setDesigns] = useState([]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		const fetchData = async () => {
			setLoading(true);
			const designs = await getAllDesigns();
			setDesigns(designs || []);
			console.log(designs);
			setLoading(false);
		};

		fetchData();
	}, []);

	return (
		<>
			{loading ? (
				<div>Loading data</div>
			) : (
				<Grid sx={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
					{designs.map((el, index) => {
						return (
							<Box key={index}>
								<TestCard design={el} />
							</Box>
						);
					})}
				</Grid>
			)}
		</>
	);
}
const labels = ['Designs', 'Folders', 'Templates'];
const tabItems = new Array(3).fill(null).map((_, i) => {
	const id = String(i + 1);
	return {
		label: labels[i],
		key: id,
		children: <TabContent />,
	};
});

// FILTER
type FilterProps = SelectProps & {
	prefixIcon?: ReactNode;
};

export function Filters() {
	return (
		<Flex
			padding='20px 0'
			sx={{ alignItems: 'center', justifyContent: 'space-between' }}
		>
			<Flex
				sx={{
					alignItems: 'center',
					justifyContent: 'flex-start',
					columnGap: 30,
				}}
			>
				<Filter prefixIcon={<FilterAltIcon />} />
				<Filter prefixIcon={<CategoryIcon />} />
			</Flex>

			<Filter prefixIcon={<ImportExportIcon />} />
		</Flex>
	);
}

export function Filter({ prefixIcon, ...other }: FilterProps) {
	const [value, setValue] = React.useState('10');

	const handleChange = (event: SelectChangeEvent) => {
		setValue(event.target.value as string);
	};

	return (
		<Box sx={{ minWidth: 120 }}>
			<FormControl fullWidth>
				<InputLabel
					children={
						<Flex sx={{ alignItems: 'center', columnGap: '3px' }}>
							{prefixIcon && (
								<div
									style={{ verticalAlign: 'middle' }}
									className='prefix-icon-wrapper'
								>
									{prefixIcon}
								</div>
							)}
							<div>Phuc</div>
						</Flex>
					}
					id='type-select-label'
				></InputLabel>

				<Select
					sx={{ '.MuiInputBase-input': { padding: '12px 15px' } }}
					labelId='type-select-label'
					id='type-select'
					value={value}
					label={
						<Flex sx={{ alignItems: 'center', columnGap: '3px' }}>
							{prefixIcon && (
								<div
									style={{ verticalAlign: 'middle' }}
									className='prefix-icon-wrapper'
								>
									{prefixIcon}
								</div>
							)}
							<div>Phuc</div>
						</Flex>
					}
					onChange={handleChange}
				>
					<MenuItem value={10}>All</MenuItem>
					<MenuItem value={20}>Following designs</MenuItem>
					<MenuItem value={30}>Your designs</MenuItem>
				</Select>
			</FormControl>
		</Box>
	);
}

// HEADER
export function Logo() {
	return (
		<Flex sx={{ alignItems: 'center', justifyContent: 'flex-start' }}>
			<Box>
				<img src='/logo.svg' width={64} height={64} alt='logo' />
			</Box>
			<Box>
				<div style={{ fontFamily: 'Pacifico', fontSize: '18px' }}>
					Hust Maker
				</div>
			</Box>
		</Flex>
	);
}

export function HeaderAction() {
	return (
		<Flex
			sx={{
				alignItems: 'center',
				justifyContent: 'center',
				columnGap: '10px',
			}}
		>
			<Box>
				<Input
					size='large'
					placeholder='Search your designs'
					prefix={<SearchOutlined />}
				/>
			</Box>

			<Box>
				<Button type='primary' size='large'>
					Create new design
				</Button>
			</Box>
		</Flex>
	);
}

export function HeaderIcon() {
	return <NotificationsIcon />;
}

const Designs: React.FC = () => {
	
	return (
		<GeneralLayout>
			<div style={{ padding: '24px 32px 120px 16px' }}>
				<Flex
					sx={{
						alignItems: 'center',
						justifyContent: 'space-between',
					}}
				>
					<Box>
						<Title>Projects</Title>
					</Box>

					<Box>
						<Button
							style={{
								background: '#f5f5f5',
								fontWeight: 500,
							}}
							size='large'
							icon={<AddIcon />}
						>
							Add new
						</Button>
					</Box>
				</Flex>

				<Box>
					<Filters />
				</Box>

				<Tabs defaultActiveKey='1' centered items={tabItems} />
			</div>
		</GeneralLayout>
		// <Layout style={{ height: '100vh' }}>
		// 	<Header
		// 		style={{
		// 			position: 'sticky',
		// 			width: '100%',
		// 			zIndex: 1000,
		// 			boxShadow: '0 2px 4px -1px rgba(57,76,96,.15)',
		// 			background: colorBgContainer,
		// 		}}
		// 	>
		// 		<Flex
		// 			sx={{
		// 				alignItems: 'center',
		// 				justifyContent: 'space-between',
		// 			}}
		// 		>
		// 			<Box>
		// 				<Logo />
		// 			</Box>

		// 			<Flex
		// 				sx={{
		// 					alignItems: 'center',
		// 					justifyContent: 'flex-end',
		// 					columnGap: '20px',
		// 				}}
		// 			>
		// 				<Box>
		// 					<HeaderAction />
		// 				</Box>

		// 				<Box>
		// 					<HeaderIcon />
		// 				</Box>

		// 				<Box>
		// 					<Avatar
		// 						size={50}
		// 						src='https://scontent.fhan14-3.fna.fbcdn.net/v/t39.30808-6/345439918_2774576999351849_7814920696261316273_n.jpg?_nc_cat=111&cb=99be929b-3346023f&ccb=1-7&_nc_sid=09cbfe&_nc_ohc=UKKLsYxmbRcAX_-aAsj&_nc_ht=scontent.fhan14-3.fna&oh=00_AfByzJLRNa1hKEc4oHFgj2AkXhMA_KPBlpVAq0hUy27dFA&oe=64B56C2F'
		// 						style={{ transition: 'all 0.3s ease' }}
		// 					/>
		// 				</Box>
		// 			</Flex>
		// 		</Flex>
		// 	</Header>
		// 	<Layout>
		// 		<CustomSider
		// 			className='custom-sider'
		// 			collapsible
		// 			collapsed={collapsed}
		// 			onCollapse={(value) => setCollapsed(value)}
		// 			width={250}
		// 			style={{
		// 				background: colorBgContainer,
		// 				display: 'flex',
		// 				justifyContent: 'space-between',
		// 				flexDirection: 'column',
		// 				paddingBottom: 0,
		// 			}}
		// 		>
		// 			<Flex
		// 				padding='8px 10px 15px'
		// 				sx={{
		// 					alignItems: 'center',
		// 					justifyContent: 'flex-start',
		// 				}}
		// 			>
		// 				<Box
		// 					sx={{
		// 						display: 'flex',
		// 						alignItems: 'center',
		// 						justifyContent: 'center',
		// 					}}
		// 				>
		// 					<Avatar
		// 						size={collapsed ? 40 : 50}
		// 						src='https://scontent.fhan14-3.fna.fbcdn.net/v/t39.30808-6/345439918_2774576999351849_7814920696261316273_n.jpg?_nc_cat=111&cb=99be929b-3346023f&ccb=1-7&_nc_sid=09cbfe&_nc_ohc=UKKLsYxmbRcAX_-aAsj&_nc_ht=scontent.fhan14-3.fna&oh=00_AfByzJLRNa1hKEc4oHFgj2AkXhMA_KPBlpVAq0hUy27dFA&oe=64B56C2F'
		// 						style={{ transition: 'all 0.3s ease' }}
		// 					/>
		// 				</Box>

		// 				<Box hidden={collapsed} sx={profileStyle.default}>
		// 					<Flex sx={{ flexDirection: 'column' }}>
		// 						<Box>
		// 							<Title style={{ fontSize: '24px' }}>
		// 								Tran Van Phuc
		// 							</Title>
		// 						</Box>
		// 						<Box>
		// 							<Text
		// 								ellipsis={{
		// 									tooltip: 'Ky thuat may tinh 04',
		// 								}}
		// 							>
		// 								Ky thuat may tinh 04
		// 							</Text>
		// 						</Box>
		// 					</Flex>
		// 				</Box>
		// 			</Flex>

		// 			<Menu
		// 				defaultSelectedKeys={['1']}
		// 				defaultOpenKeys={['sub1']}
		// 				mode='inline'
		// 				theme='light'
		// 				items={items}
		// 				style={{ borderRight: 0 }}
		// 			/>
		// 		</CustomSider>
		// 		<Layout
		// 			style={{ overflow: 'auto', background: colorBgContainer }}
		// 		>
		// 			<Content
		// 				style={{
		// 					margin: 0,
		// 					minHeight: 280,
		// 					background: colorBgContainer,
		// 				}}
		// 			>
		// 				<div style={{ padding: '24px 32px 120px 16px' }}>
		// 					<Flex
		// 						sx={{
		// 							alignItems: 'center',
		// 							justifyContent: 'space-between',
		// 						}}
		// 					>
		// 						<Box>
		// 							<Title>Projects</Title>
		// 						</Box>

		// 						<Box>
		// 							<Button
		// 								style={{
		// 									background: '#f5f5f5',
		// 									fontWeight: 500,
		// 								}}
		// 								size='large'
		// 								icon={<AddIcon />}
		// 							>
		// 								Add new
		// 							</Button>
		// 						</Box>
		// 					</Flex>

		// 					<Box>
		// 						<Filters />
		// 					</Box>

		// 					<Tabs
		// 						defaultActiveKey='1'
		// 						centered
		// 						items={tabItems}
		// 					/>
		// 				</div>
		// 			</Content>
		// 		</Layout>
		// 	</Layout>
		// </Layout>
	);
};

// const Designs: React.FC = () => {
// 	const [designs, setDesigns] = useState([]);
// 	const [loading, setLoading] = useState(false);

// 	useEffect(() => {
// 		const fetchData = async () => {
// 			setLoading(true);
// 			const designs = await getAllDesigns();
// 			setDesigns(designs);
// 			console.log(designs);
// 			setLoading(false);
// 		};

// 		fetchData();
// 	}, []);

// 	return (
// 		<Flex sx={{padding: 50, flex: 1, rowGap: 20, columnGap: 20, flexWrap: 'wrap'}}>
// 			{loading ? (
// 				<div>Loading...</div>
// 			) : (
// 				designs.map((el, ind) => {
// 					return (
// 						<Card sx={{maxWidth: 345 }}>
// 							<CardMedia
// 								sx={{ height: 140 }}
// 								image={`http://127.0.0.1:4354/images/designs/${el.thumbnail}`}
// 								title='green iguana'
// 							/>
// 							<CardContent>
// 								<Typography
// 									gutterBottom
// 									variant='h5'
// 									component='div'
// 								>
// 									<a href={`designs/${el.id}`}>
// 										{el.name}
// 									</a>
// 								</Typography>
// 								<Typography
// 									variant='body2'
// 									color='text.secondary'
// 								>
// 									{el.description}
// 								</Typography>
// 							</CardContent>
// 						</Card>
// 					);
// 				})
// 			)}
// 		</Flex>
// 	);
// };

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
