import axios from 'axios';
import { useRouter } from 'next/router';
import { useCookies } from 'react-cookie';
import jwtDecode from 'jwt-decode';
import React, { useState, useEffect } from 'react';
import { useMeasure } from 'react-use';
import {toast} from 'react-toastify';

import { Flex, IconButton, Input } from 'theme-ui';
import { DownloadIcon, LogoIcon, GithubIcon } from '../../layouts/NavbarIcons';
import { Avatar, Stack } from '@mui/material';

import { fabric } from 'fabric';
import { FabricJSCanvas, useFabricJSEditor } from 'fabricjs-react';

import { v4 as uuid } from 'uuid';

import styles from './template.module.css';

import { Layout, theme } from 'antd';

import Panel from '../../components/panel/Panel';

import FabricCanvasContext from '../../components/canvas/CanvasContext';
import ProtectedRoute from '../../components/auth/ProtectedRoute';

const { Header, Content, Sider } = Layout;

interface TemplateProps {
	id: string,
	name: string,
	description: string,
	metadata: Object[],
	createdAt: Date,
	updatedAt: Date,
	thumbnail: string
}

const TemplateCreate: React.FC = () => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	const [contentRef, { width, height }] = useMeasure();
	const [user, setUser] = useState(null);
	const [cookies] = useCookies(['jwt']);

	const { editor, onReady } = useFabricJSEditor();

	const [color, setColor] = useState<string>('#35363a');
	const [fillColor, setFillColor] = useState<string>('#ffffff');
	const [template, setTemplate] = useState<TemplateProps>(null);

	// event listener
	useEffect(() => {
		if (!editor || !fabric){
			return;
		}

		const zoomHandler = (opt: fabric.IEvent<WheelEvent>): void => {
			var delta = opt.e.deltaY; // > 0 (zoom in); < 0 (zoom out)
			var zoom = editor.canvas.getZoom();
			zoom *= 0.999 ** delta;
			if (zoom > 5) zoom = 5;
			if (zoom < 1) zoom = 1;

			editor.canvas.zoomToPoint(
				{ x: opt.e.offsetX, y: opt.e.offsetY },
				zoom
			);

			opt.e.preventDefault();
			opt.e.stopPropagation();
		};
		editor.canvas.on('mouse:wheel', zoomHandler);

		return () => {
			editor.canvas.off('mouse:wheel', zoomHandler);
		}

	}, [editor]);
	
	// TODO: create a clipping bound
	const addClipBound = () => {
		const region = {
			width: 400,
			height: 500,
		};
		// Create a clipping region using a rectangle
		const clipRect = new fabric.Rect({
			left: 100,
			top: 100,
			width: 400,
			height: 300,
			fill: 'transparent',
			stroke: 'blue',
			strokeWidth: 2,
			selectable: false,
			evented: false,
		});

		editor.canvas.add(clipRect);

		editor.canvas.on('object:moving', (opt: any) => {
			const target = opt.target as fabric.Object;
			if (
				target.left < clipRect.left ||
				target.top < clipRect.top ||
				target.left + target.width! > clipRect.left + clipRect.width ||
				target.top + target.height! > clipRect.top + clipRect.height
			) {
				target.clipPath = clipRect;
			} else {
				target.clipPath = null;
			}
		});

		editor.canvas.renderAll();
	};

	// change color of line (stroke)
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		editor.setStrokeColor(color);
	}, [color]);

	// change color inside element (fill)
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		const selectedObjs = editor.canvas.getActiveObjects();
		selectedObjs.forEach((el) => {
			el.set('fill', fillColor);
		});

		editor.canvas.requestRenderAll();

		editor.canvas.fire('object:modified', {
			target: selectedObjs[0]?.group
				? selectedObjs[0].group
				: selectedObjs,
		});

	}, [fillColor]);

	// init editor canvas
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		editor.canvas.setWidth(width);
		editor.canvas.setHeight(height);
	}, [editor, height, width]);

	const onClear = () => {
		editor.deleteAll();
	};
	const onDelete = () => {
		const objs = editor.canvas.getActiveObjects();

		objs.forEach(el => {
			editor.canvas.remove(el);
		});

		// clear the selection
		editor.canvas.discardActiveObject();
		editor.canvas.requestRenderAll();
	};
	const onResetPosition = () => {
		const container = editor.canvas.wrapperEl.parentNode;
		const containerWidth = container.offsetWidth;
		const containerHeight = container.offsetHeight;
		const canvasWidth = editor.canvas.width;
		const canvasHeight = editor.canvas.height;

		// Calculate the position to center the canvas horizontally
		const horizontalOffset = (containerWidth - canvasWidth) / 2;

		// Calculate the position to center the canvas vertically
		const verticalOffset = (containerHeight - canvasHeight) / 2;

		// Set the canvas position
		editor.canvas.setViewportTransform([1, 0, 0, 1, 0, 0]); //  reset the zoom level
		editor.canvas.absolutePan(
			new fabric.Point(horizontalOffset, verticalOffset)
		);
	};
	const onSave = async () => {
		onResetPosition();

		editor.canvas.width = editor.canvas.width * editor.canvas.getZoom();
		editor.canvas.height = editor.canvas.height * editor.canvas.getZoom();

		const imageExport = editor.canvas.toDataURL();
		try {
			const url = 'http://127.0.0.1:4354/api/v1/templates';
			const data = {
				name: 'Test template',
				metadata: editor.canvas.getObjects(),
				description: 'Just for testing',
				thumbnail: imageExport
			};
			const headers = {
				Authorization: `Bearer ${cookies.jwt}`
			}

			let res;
			if (!template){
				res = await axios.post(url, data, {headers});
				setTemplate(res.data.data.doc);
			} else {
				res = await axios.patch(`${url}/${template.id}`, data, {headers});
				setTemplate(res.data.data.doc);
			}

			if (res.data.status === 'success'){
				toast.success('Save template successfully');
			}
		} catch (err){
			toast.error(err.response.data.message);
		}
	};

	const downloadImage = () => {
		onResetPosition();
		editor.canvas.width = editor.canvas.width * editor.canvas.getZoom();
		editor.canvas.height = editor.canvas.height * editor.canvas.getZoom();
		
		const data = editor.canvas?.toDataURL({
			multiplier: 3,
			top: 0,
			left: 0,
			height: editor.canvas.height,
			width: editor.canvas.width,
		});
		// const data= canvas?.toDataURL("image/png");
		if (data) {
			const a = document.createElement('a');
			a.href = data;
			a.download = 'drawing.png';
			a.click();
		}
	};

	const [designName, setDesignName] = useState<string>('My First Template');

	// const decoded = jwtDecode(jwt);
	// const userId = decoded.payload.id;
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
			} catch (error) {
				console.error(error)
			}
		};
		fetchUser();
	}, [cookies]);

	if (!user) {
		return <div>Loading ...</div>;
	}

	function stringToColor(string) {
		let hash = 0;
		let i;

		/* eslint-disable no-bitwise */
		for (i = 0; i < string.length; i += 1) {
			hash = string.charCodeAt(i) + ((hash << 5) - hash);
		}

		let color = '#';

		for (i = 0; i < 3; i += 1) {
			const value = (hash >> (i * 8)) & 0xff;
			color += `00${value.toString(16)}`.slice(-2);
		}
		/* eslint-enable no-bitwise */

		return color;
	}

	function stringAvatar(name) {
		return {
			sx: {
				bgcolor: stringToColor(name),
			},
			children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
		};
	}

	return (
		<FabricCanvasContext.Provider
				value={React.createRef<fabric.Canvas>(null)}
			>
<Layout style={{ height: '100vh', width: '100vw' }}>
			<Header
				className='header'
				style={{ height: 'fit-content', padding: 0 }}
			>
				<Flex
					sx={{
						fontFamily: 'Mukta',
						height: '60px',
						background: 'linear-gradient(90deg, #00c4cc, #7d2ae8)',
						justifyContent: 'space-between',
						color: '#fff',
						padding: '0 1rem',
					}}
				>
					<Flex sx={{ alignItems: 'center' }}>
						<LogoIcon height='36px' />
					</Flex>

					<Flex sx={{ alignItems: 'center' }}>
						<Input
							sx={{
								textAlign: 'center',
								border: 'none',
								outline: 0,
							}}
							value={designName}
							onChange={(e) => setDesignName(e.target.value)}
							placeholder='New template'
						/>
					</Flex>

					<Flex sx={{ alignItems: 'center', columnGap: 5 }}>
						<Flex sx={{ alignItems: 'center' }}>
							<IconButton>
								<DownloadIcon
									style={{ color: '#fff' }}
									onClick={downloadImage}
								/>
							</IconButton>
							<a
								style={{
									color: '#fff',
									outline: 'none',
									marginLeft: '1rem',
								}}
								href='https://github.com/xorb/react-design-editor'
							>
								<IconButton>
									<GithubIcon />
								</IconButton>
							</a>
						</Flex>

						<Flex sx={{ alignItems: 'center' }}>
							<Avatar {...stringAvatar(user.name)} />
						</Flex>
					</Flex>
				</Flex>
			</Header>
			<Layout>
				<Sider
					width='fit-content'
					style={{ background: colorBgContainer }}
				>
					<Panel editor={editor}/>
				</Sider>
				<Layout style={{ background: '#fff', padding: '24px 0' }}>
					<div>
						<button onClick={onResetPosition}>
							Reset position
						</button>

						<button onClick={onClear}>Clear all</button>
						<button onClick={onDelete}>Delete</button>
						<button>Crop Image</button>
						<button onClick={onSave}>Save</button>
						<label>
							<input
								type='color'
								value={color}
								onChange={(e) => setColor(e.target.value)}
							/>
						</label>
						<label>
							<input
								type='color'
								value={fillColor}
								onChange={(e) => setFillColor(e.target.value)}
							/>
						</label>
					</div>
					<Content
						ref={contentRef}
						style={{
							padding: 24,
							margin: 0,
							minHeight: 280,
							background: '#f5f5f5',
						}}
					>
						<FabricJSCanvas
							className={styles['editor-canvas']}
							onReady={onReady}
						/>
					</Content>
				</Layout>
			</Layout>
		</Layout>
			</FabricCanvasContext.Provider>
		
	);
};

export default ProtectedRoute(TemplateCreate);
