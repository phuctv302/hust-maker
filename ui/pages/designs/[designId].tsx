import { fabric } from 'fabric';
import { io, Socket } from 'socket.io-client';
import React, { useEffect, useRef, useState } from 'react';

import { Layout, theme } from 'antd';
import { Flex } from 'theme-ui';

import Panel from '@components/panel/Panel';
import Header from '@layouts/design/Header';
import FabricCanvasContext from '@components/canvas/CanvasContext';
import Canvas from '@components/canvas/design/Canvas';
import Toolbox from '@components/toolbox/Toolbox';

import ProtectedRoute from '@components/auth/ProtectedRoute';
import { useAppSelector } from '@store/hooks';
import ProtectedPage from '@components/auth/ProtectedPage';
import ProtectedDesignPage from '@components/auth/ProtectedDesignPage';
import ProtectedDesignRoute from '@components/auth/ProtectedDesignRoute';
import MenuContext from '@components/menu/MenuContext';

import getConfig from 'next/config';
const { serverRuntimeConfig, publicRuntimeConfig } = getConfig();

const { Content, Sider, Footer } = Layout;

const SocketContext = React.createContext(null);
export { SocketContext };

const SOCKET_HOST = publicRuntimeConfig.SOCKET_HOST || 'localhost';
const SOCKET_PORT = publicRuntimeConfig.SOCKET_PORT || 3001;
const SOCKET_PROTOCOL = publicRuntimeConfig.SOCKET_PROTOCOL || 'ws';

const Design: React.FC = () => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	const [showSider, setShowSider] = useState(false);

	const socket = useRef<Socket>(null);

	const currentUser = useAppSelector((state) => state.app.currentUser);
	const design = useAppSelector((state) => state.app.design);
	const designPermission = useAppSelector((state) => state.app.designPermission);

	useEffect(() => {
		if (!currentUser || !design) {
			return;
		}

		if (
			(currentUser.id == design.user.id) ||
			(designPermission && designPermission.type === 'edit')
		) {
			setShowSider(true);
		}
	}, [currentUser, design, designPermission]);

	// Socket
	// connect socket
	// const localTest = 'localhost:3001';
	React.useEffect(() => {
		const newSocket: Socket = io({
			host: SOCKET_HOST,
			port: SOCKET_PORT,
			protocols: SOCKET_PROTOCOL,
			path: '/hm-socket',
			transports: ['websocket', 'polling'],
		});

		newSocket.on('connection', () => console.log('[x] Socket connected successfully!'));
		newSocket.on('connect_error', (err) => {
			console.log(`connect_error due to ${err.message}`);
		});

		socket.current = newSocket;

		return () => {
			newSocket.disconnect();
		};
	}, []);

	// join socket room
	useEffect(() => {
		if (!socket.current || !currentUser || !design) {
			return;
		}

		socket.current.emit('join-design', {
			designId: design.id,
			user: currentUser,
		});
	}, [socket, design]);

	return (
		<ProtectedPage>
			<ProtectedDesignPage>
				<FabricCanvasContext.Provider value={React.createRef<fabric.Canvas>()}>
					<SocketContext.Provider value={socket?.current}>
						<Layout
							style={{
								height: '100vh',
								width: '100vw',
								overflow: 'hidden',
							}}
						>
							<Header />

							<Layout>
								{showSider && (
									<Sider
										width='fit-content'
										style={{
											background: colorBgContainer,
										}}
									>
										<Panel />
									</Sider>
								)}

								<Flex
									backgroundColor='#f5f5f5'
									sx={{
										flexDirection: 'column',
										flex: 1,
										overflow: 'auto',
									}}
								>
									<Toolbox />
									<MenuContext>
										<Content
											onMouseEnter={(e) => {
												const target = e.target as HTMLElement;
												target.style.outline = '2px solid green';
											}}
											onMouseLeave={(e) => {
												const target = e.target as HTMLElement;
												target.style.outline = 'none';
											}}
											style={{
												padding: 0,
												margin: '0 auto',
												marginTop: 20,
												marginBottom: 20,
												background: '#f5f5f5',
												flex: 1,
												position: 'relative',
												overflow: 'hidden',
											}}
										>
											<Canvas />
										</Content>
									</MenuContext>

									<Footer style={{ background: '#fff', position: 'relative' }}></Footer>
								</Flex>
							</Layout>
						</Layout>
					</SocketContext.Provider>
				</FabricCanvasContext.Provider>
			</ProtectedDesignPage>
		</ProtectedPage>
	);
};

export default ProtectedRoute(ProtectedDesignRoute(Design));
