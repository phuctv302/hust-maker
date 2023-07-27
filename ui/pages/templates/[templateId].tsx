import { fabric } from 'fabric';
import React, { RefObject, useContext, useEffect } from 'react';
import { toast } from 'react-toastify';

import { Layout, theme } from 'antd';
import { Flex } from 'theme-ui';

import Panel from '@components/panel/Panel';
import Header from '@layouts/template/Header';
import FabricCanvasContext from '@components/canvas/CanvasContext';
import Canvas from '@components/canvas/template/Canvas';
import Toolbox from '@components/toolbox/Toolbox';
import Toolbar from '@components/toolbar/Toolbar';

import ProtectedRoute from '@components/auth/ProtectedRoute';
import ProtectedPage from '@components/auth/ProtectedPage';
import ProtectedTemplateRoute from '@components/auth/ProtectedTemplateRoute';
import ProtectedTemplatePage from '@components/auth/ProtectedTemplatePage';
import MenuContext from '@components/menu/MenuContext';

const { Content, Sider, Footer, Header: AntdHeader } = Layout;

const SocketContext = React.createContext(null);
export { SocketContext };

const TemplateDesign: React.FC = () => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	return (
		<ProtectedPage>
			<ProtectedTemplatePage>
				<FabricCanvasContext.Provider value={React.createRef<fabric.Canvas>()}>
					<Layout
						style={{
							height: '100vh',
							overflow: 'hidden',
						}}
					>
						<Header />

						<Layout>
							<Sider
								width='fit-content'
								style={{
									background: colorBgContainer,
								}}
							>
								<Panel />
							</Sider>

							<Layout
								style={{
									overflow: 'auto',
									background: colorBgContainer,
								}}
							>
								<Toolbox />

								<MenuContext>
									<Content
										style={{
											margin: 0,
											minHeight: 300,
											background: colorBgContainer,
										}}
									>
										<Flex
											backgroundColor='#f5f5f5'
											sx={{
												alignItems: 'center',
												justifyContent: 'center',
												height: '100%',
												padding: '20px 0',
											}}
										>
											<Canvas />
										</Flex>
									</Content>
								</MenuContext>

								<Footer style={{ background: '#fff', position: 'relative' }}>
									<Toolbar />
								</Footer>
							</Layout>
						</Layout>
					</Layout>
				</FabricCanvasContext.Provider>
			</ProtectedTemplatePage>
		</ProtectedPage>
	);
};

export default ProtectedRoute(ProtectedTemplateRoute(TemplateDesign));
