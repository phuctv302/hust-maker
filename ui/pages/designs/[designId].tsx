import axios from 'axios';
import { fabric } from 'fabric';
import { io, Socket } from 'socket.io-client';
import { v4 as uuid } from 'uuid';
import React, { useState, useEffect, useRef, useContext } from 'react';
import { useRouter } from 'next/router';
import { useCookies } from 'react-cookie';
import { useMeasure } from 'react-use';
import ResizeObserver from 'resize-observer-polyfill';
import jwtDecode from 'jwt-decode';
import { toast } from 'react-toastify';

import { Layout, theme } from 'antd';

import styles from './design.module.css';

import Panel from '../../components/panel/Panel';
import MyHeader from '../../layouts/Header';
import FabricCanvasContext from '../../components/canvas/CanvasContext';
import DesignContext from './DesignContext';
import Canvas from '../../components/canvas/Canvas';
import Toolbox from '../../components/toolbox/Toolbox';
import Toolbar from '../../components/toolbar/Toolbar';
import { Flex } from 'theme-ui';

import { Provider } from 'react-redux';
import store from '../../store/store';
import CursorOverlay from '../../components/cursor/CursorOverlay';

const { Content, Sider, Footer } = Layout;

const SocketContext = React.createContext(null);
export { SocketContext };

const Design: React.FC = () => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	const router = useRouter();
	const [user, setUser] = useState(null);
	const [design, setDesign] = useState(null);
	const [cookies, setCookie, removeCookie] = useCookies(['jwt']);

	const socket = useRef<Socket>(null);

	// Socket
	// connect socket
	React.useEffect(() => {
		const newSocket: Socket = io('http://localhost:3001');
		socket.current = newSocket;
		console.log('[x] Socket connected successfully!');

		return () => {
			newSocket.disconnect();
		};
	}, []);

	// fetch product data
	useEffect(() => {
		if (!router.isReady) {
			return;
		}

		const fetchData = async () => {
			const design = await getDesign(router.query.designId);
			setDesign(design);
		};

		fetchData();
	}, [router.isReady]);

	// join socket room
	useEffect(() => {
		if (!design || !socket.current || !user) {
			return;
		}

		socket.current.emit('join-design', { designId: design.id, user });
	}, [design, user]);

	// const decoded = jwtDecode(jwt);
	// const userId = decoded.payload.id;
	// TODO: make real login and register functionalities
	useEffect(() => {
		if (!cookies || !cookies.jwt) {
			return;
		}

		const decoded = jwtDecode(cookies.jwt);
		const userId = decoded.id;

		const fetchUser = async () => {
			try {
				const response = await axios.get(
					`http://127.0.0.1:4354/api/v1/users/${userId}`
				);
				const curUser = response.data.data;
				setUser(curUser);

				// const existedUser = joiners.find(
				// 	(el) => el && el.id == curUser.id
				// );
				// if (!existedUser) {
				// 	joiners.push(curUser);
				// 	console.log(joiners);
				// 	setJoiners([...joiners]);
				// }
			} catch (error) {
				console.error(error);
			}
		};
		fetchUser();
	}, [cookies]);

	if (!user) {
		return <div>Loading user ...</div>;
	}
	if (!design) {
		return <div>Loading design ...</div>;
	}

	// const downloadImage = () => {
	// 	const data = canvas.current?.toDataURL({
	// 		multiplier: 3,
	// 		top: 0,
	// 		left: 0,
	// 		height: canvas.current.height,
	// 		width: canvas.current.width,
	// 	});
	// 	// const data= canvas?.toDataURL("image/png");
	// 	if (data) {
	// 		const a = document.createElement('a');
	// 		a.href = data;
	// 		a.download = 'drawing.png';
	// 		a.click();
	// 	}
	// };

	return (
		<Provider store={store}>
			<FabricCanvasContext.Provider
				value={React.createRef<fabric.Canvas>(null)}
			>
				<DesignContext.Provider value={design}>
					<SocketContext.Provider value={socket?.current}>
						<Layout style={{ height: '100vh', width: '100vw' }}>
							<MyHeader user={user} design={design} />

							<Layout>
								<Sider
									width='fit-content'
									style={{ background: colorBgContainer }}
								>
									<Panel />
								</Sider>

								<Flex
									backgroundColor='#f5f5f5'
									sx={{
										flexDirection: 'column',
										flex: 1,
										overflow: 'auto',
									}}
								>
									<Toolbox />

									<Content
										onMouseEnter={(e) => {
											const target =
												e.target as HTMLElement;
											target.style.outline =
												'2px solid green';
										}}
										onMouseLeave={(e) => {
											const target =
												e.target as HTMLElement;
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
										}}
									>
										<Canvas user={user} design={design} />
										
										<CursorOverlay />
									</Content>

									<Footer style={{ background: '#fff' }}>
										<Toolbar />
									</Footer>
								</Flex>
							</Layout>
						</Layout>
					</SocketContext.Provider>
				</DesignContext.Provider>
			</FabricCanvasContext.Provider>
		</Provider>
	);
};

// get product design data
async function getDesign(designId: string) {
	try {
		const url = `http://127.0.0.1:4354/api/v1/designs/${designId}`;
		const res = await axios.get(url);

		if (res.data.status === 'success') {
			return res.data.data;
		}
	} catch (err) {
		toast.error(err?.response?.data?.message || 'Error fetching Product');
	}
}

export default Design;
