import React, { useState } from 'react';
import ReactCSS from 'reactcss';

// antd
import { Button } from 'antd';
import {
	HomeOutlined,
	ProjectOutlined,
	AntDesignOutlined,
	SearchOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Avatar, Typography, Card, Input } from 'antd';
import { Layout, theme } from 'antd';

// mui
import NotificationsIcon from '@mui/icons-material/Notifications';
import { Flex, Box } from 'theme-ui';

// custom
import CustomSider from '../../components/sider/CustomSider';
import CustomMenu from '../../components/menu/CustomMenu';
import { MenuItem, getMenuItem } from '../../components/menu/CustomMenu';

const { Header, Content } = Layout;
const { Text, Title } = Typography;

interface GeneralLayoutProps {
	children: React.ReactNode;
}

// MENU
const items: MenuItem[] = [
	getMenuItem('Home', '/', <HomeOutlined />),
	getMenuItem('Projects', '/projects', <ProjectOutlined />),
	getMenuItem('Templates', '/templates', <AntDesignOutlined />),
];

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
	return (
		<Flex sx={{ alignItems: 'center', justifyContent: 'center' }}>
			<Box>
				<NotificationsIcon />
			</Box>
		</Flex>
	);
}

const GeneralLayout: React.FC<GeneralLayoutProps> = ({ children }) => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	// PROFILE CSS TRANSITION STYLES
	const profileStyle = ReactCSS({
		default: {
			default: {
				flex: 1,
				paddingLeft: 10,
				transition:
					'opacity 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),margin 0.3s,color 0.3s, width: 3s',
			},
			collapsed: {
				width: 0,
				opacity: 0,
				overflow: 'hidden',
				transition:
					'opacity 0.3s cubic-bezier(0.645, 0.045, 0.355, 1),margin 0.3s,color 0.3s, width: 0.3s',
			},
		},
	});

	const [collapsed, setCollapsed] = useState(false);

	return (
		<Layout style={{ height: '100vh', overflow: 'hidden' }}>
			<Header
				style={{
					position: 'sticky',
					width: '100%',
					zIndex: 1000,
					boxShadow: '0 2px 4px -1px rgba(57,76,96,.15)',
					background: colorBgContainer,
				}}
			>
				<Flex
					sx={{
						alignItems: 'center',
						justifyContent: 'space-between',
					}}
				>
					<Box>
						<Logo />
					</Box>

					<Flex
						sx={{
							alignItems: 'center',
							justifyContent: 'flex-end',
							columnGap: '20px',
						}}
					>
						<Box>
							<HeaderAction />
						</Box>

						<Box>
							<HeaderIcon />
						</Box>

						<Box>
							<Avatar
								size={50}
								src='https://scontent.fhan14-3.fna.fbcdn.net/v/t39.30808-6/345439918_2774576999351849_7814920696261316273_n.jpg?_nc_cat=111&cb=99be929b-3346023f&ccb=1-7&_nc_sid=09cbfe&_nc_ohc=UKKLsYxmbRcAX_-aAsj&_nc_ht=scontent.fhan14-3.fna&oh=00_AfByzJLRNa1hKEc4oHFgj2AkXhMA_KPBlpVAq0hUy27dFA&oe=64B56C2F'
								style={{ transition: 'all 0.3s ease' }}
							/>
						</Box>
					</Flex>
				</Flex>
			</Header>

			<Layout>
				<CustomSider
					collapsible
					collapsed={collapsed}
					onCollapse={(value) => setCollapsed(value)}
				>
					<Flex
						padding='8px 10px 15px'
						sx={{
							alignItems: 'center',
							justifyContent: `${
								collapsed ? 'center' : 'flex-start'
							}`,
						}}
					>
						<Box
							sx={{
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							<Avatar
								size={collapsed ? 40 : 50}
								src='https://scontent.fhan14-3.fna.fbcdn.net/v/t39.30808-6/345439918_2774576999351849_7814920696261316273_n.jpg?_nc_cat=111&cb=99be929b-3346023f&ccb=1-7&_nc_sid=09cbfe&_nc_ohc=UKKLsYxmbRcAX_-aAsj&_nc_ht=scontent.fhan14-3.fna&oh=00_AfByzJLRNa1hKEc4oHFgj2AkXhMA_KPBlpVAq0hUy27dFA&oe=64B56C2F'
								style={{ transition: 'all 0.3s ease' }}
							/>
						</Box>

						<Box hidden={collapsed} sx={profileStyle.default}>
							<Flex sx={{ flexDirection: 'column' }}>
								<Box>
									<Title style={{ fontSize: '24px' }}>
										Tran Van Phuc
									</Title>
								</Box>
								<Box>
									<Text
										ellipsis={{
											tooltip: 'Ky thuat may tinh 04',
										}}
									>
										Ky thuat may tinh 04
									</Text>
								</Box>
							</Flex>
						</Box>
					</Flex>

					<CustomMenu
						mode='inline'
						theme='light'
						items={items}
						style={{ borderRight: 0 }}
					/>
				</CustomSider>
				<Layout
					style={{
						overflow: 'auto',
						background: colorBgContainer,
						scrollbarGutter: 'stable',
					}}
				>
					<Content
						style={{
							margin: 0,
							minHeight: 280,
							background: colorBgContainer,
						}}
					>
						<div style={{ padding: '24px 32px 120px 16px' }}>
							{children}
						</div>
					</Content>
				</Layout>
			</Layout>
		</Layout>
	);
};

export default GeneralLayout;
