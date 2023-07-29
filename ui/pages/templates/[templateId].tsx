import { fabric } from 'fabric';
import React, { RefObject, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { Layout, theme } from 'antd';
import { Flex } from 'theme-ui';

import Panel from '@components/panel/Panel';
import Header from '@layouts/template/Header';
import FabricCanvasContext from '@components/canvas/CanvasContext';
import Canvas from '@components/canvas/template/Canvas';
import Toolbox from '@components/toolbox/Toolbox';

import ProtectedRoute from '@components/auth/ProtectedRoute';
import ProtectedPage from '@components/auth/ProtectedPage';
import ProtectedTemplateRoute from '@components/auth/ProtectedTemplateRoute';
import ProtectedTemplatePage from '@components/auth/ProtectedTemplatePage';
import MenuContext from '@components/menu/MenuContext';
import { useAppSelector } from '@store/hooks';

const { Content, Sider, Footer, Header: AntdHeader } = Layout;

const SocketContext = React.createContext(null);
export { SocketContext };

const TemplateDesign: React.FC = () => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	const [showSider, setShowSider] = useState(false);
	const currentUser = useAppSelector((state) => state.app.currentUser);
	const template = useAppSelector((state) => state.app.template);
	const templatePermission = useAppSelector((state) => state.app.templatePermission);

	useEffect(() => {
		if (!currentUser || !template) {
			return;
		}

		if (currentUser.id == template.user.id || (templatePermission && templatePermission.type === 'edit')) {
			setShowSider(true);
		}
	}, [currentUser, template, templatePermission]);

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

								<Footer style={{ background: '#fff', position: 'relative' }}></Footer>
							</Layout>
						</Layout>
					</Layout>
				</FabricCanvasContext.Provider>
			</ProtectedTemplatePage>
		</ProtectedPage>
	);
};

export default ProtectedRoute(ProtectedTemplateRoute(TemplateDesign));
