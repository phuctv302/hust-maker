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
import ProtectedRoute from '../../components/auth/ProtectedRoute';

import getConfig from 'next/config';
const { serverRuntimeConfig, publicRuntimeConfig } = getConfig()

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
							src={`${publicRuntimeConfig.IMAGE_CLOUD_PATH}/designs/${design.thumbnail}`}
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
					<Avatar src={`${publicRuntimeConfig.IMAGE_CLOUD_PATH}/users/${currentUser?.image}`} />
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
	);
};

async function getAllDesigns() {
	try {
		const url = `${publicRuntimeConfig.API_URL}/api/v1/designs`;
		const res = await axios.get(url);

		if (res.data.status === 'success') {
			return res.data.data;
		}
	} catch (err) {
		toast.error(err.response?.data?.message || 'Error fetching Designs');
	}
}

export default ProtectedRoute(Designs);
