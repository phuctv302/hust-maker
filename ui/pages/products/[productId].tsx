import axios from 'axios';
import { useRouter } from 'next/router';
import { useCookies } from 'react-cookie';
import jwtDecode from 'jwt-decode';
import React, { useState, useEffect } from 'react';
import { useMeasure } from 'react-use';
import {toast} from 'react-toastify';

import { Flex, IconButton, Input } from 'theme-ui';
import { DownloadIcon, LogoIcon, GithubIcon } from '@layouts/NavbarIcons';
import { Avatar, Stack } from '@mui/material';

import { fabric } from 'fabric';
import { FabricJSCanvas, useFabricJSEditor } from 'fabricjs-react';

import { v4 as uuid } from 'uuid';

import styles from './product.module.css';

import { Layout, theme } from 'antd';

import Panel from '@components/panel/Panel';
import ProtectedRoute from '@components/auth/ProtectedRoute';

import getConfig from 'next/config';
const { serverRuntimeConfig, publicRuntimeConfig } = getConfig()

const { Header, Content, Sider } = Layout;

interface ProductProps {
	id: string,
	name: string,
	description: string,
	image: string,
	createdAt: Date,
	updatedAt: Date,
}

const Product: React.FC = () => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	const [contentRef, { width, height }] = useMeasure();
	const [user, setUser] = useState(null);
	const [cookies] = useCookies(['jwt']);

	const { editor, onReady } = useFabricJSEditor();

	const [color, setColor] = useState<string>('#35363a');
	const [fillColor, setFillColor] = useState<string>('#ffffff');
	const [product, setProduct] = useState<ProductProps>(null);
	const [productName, setProductName] = useState<string>('');

	const router = useRouter();

	// fetch product data
	useEffect(() => {
		if (!router.isReady){
			return;
		}

		const fetchData = async () => {
			const product = await getProduct(router.query.productId);
			setProduct(product);
			setProductName(product.name);
		}

		fetchData();
	}, [router.isReady]);

	// event listener
	useEffect(() => {
		if (!editor || !fabric){
			return;
		}

		// for canvas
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

		// on click
		function clickHandler(opt: fabric.IEvent<MouseEvent>): void {
			const evt = opt.e;
			if (evt.ctrlKey === true) {
				this.isDragging = true;
				this.selection = false;
				this.lastPosX = evt.clientX;
				this.lastPosY = evt.clientY;
			}
		}

		// on dragging
		function dragHandler(opt: fabric.IEvent<MouseEvent>): void {
			if (this.isDragging) {
				var e = opt.e;
				var vpt = this.viewportTransform;
				vpt[4] += e.clientX - this.lastPosX;
				vpt[5] += e.clientY - this.lastPosY;
				this.requestRenderAll();
				this.lastPosX = e.clientX;
				this.lastPosY = e.clientY;
			}
		}

		// on release click
		function releaseHandler(opt: fabric.IEvent<MouseEvent>): void {
			// on mouse up we want to recalculate new interaction
			// for all objects, so we call setViewportTransform
			this.setViewportTransform(this.viewportTransform);
			this.isDragging = false;
			this.selection = true;
		}

		editor.canvas.on('mouse:wheel', zoomHandler);
		editor.canvas.on('mouse:down', clickHandler.bind(editor.canvas));
		editor.canvas.on('mouse:move', dragHandler.bind(editor.canvas));
		editor.canvas.on('mouse:up', releaseHandler.bind(editor.canvas));

		return () => {
			editor.canvas.off('mouse:wheel', zoomHandler);
			editor.canvas.off('mouse:down', clickHandler.bind(editor.canvas));
			editor.canvas.off('mouse:move', dragHandler.bind(editor.canvas));
			editor.canvas.off('mouse:up', releaseHandler.bind(editor.canvas));
		}

	}, [editor]);

	// add background(product) to canvas
	const addBackground = () => {
		if (!editor || !fabric || !product) {
			return;
		}

		fabric.Image.fromURL(`${publicRuntimeConfig.IMAGE_CLOUD_PATH}/products/${product.image}`, (image: any) => {
			image.scaleToWidth(editor.canvas.width);
			image.scaleToWidth(editor.canvas.height);

			editor.canvas.setBackgroundImage(
				image,
				editor.canvas.renderAll.bind(editor.canvas)
			);
			editor.canvas.backgroundImage.center();
		}, {crossOrigin: 'anonymous'});
	};

	// TODO: create a clipping bound
	const designArea = new fabric.Rect({
		left: 50, // X coordinate of the top-left corner of the design area
		top: 50, // Y coordinate of the top-left corner of the design area
		width: 400, // Width of the design area
		height: 300, // Height of the design area
		fill: 'transparent', // Make the design area transparent
		stroke: '#000', // Border color of the design area
		strokeWidth: 1, // Border width of the design area
		selectable: false, // Disable selection of the design area
	});
	

	const toggleClipBound = () => {

	}
	
	const addDesignArea = () => {
		editor.canvas.add(designArea);
	}
	const addTestRect = () => {
		editor.canvas.add(new fabric.Rect({top: 52, left: 51, width:100, height: 100}));
	}



	// init editor canvas
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		editor.canvas.setWidth(width);
		editor.canvas.setHeight(height);
		editor.canvas.preserveObjectStacking = true;
		addBackground();
		fabric.Object.prototype.cornerColor = 'blue';
  		fabric.Object.prototype.cornerStyle = 'circle';
		fabric.Object.prototype.transparentCorners = false;
	}, [editor, editor?.canvas.backgroundImage, height, width]);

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

		try {
			const url = `${publicRuntimeConfig.API_URL}/api/v1/products`;

			const res = await axios.patch(`${url}/${product.id}`);
			
			if (res.data.status === 'success'){
				toast.success('Save product successfully');
				setProduct(res.data.data);
			}
		} catch (err){
			toast.error(err.response.data.message);
		}
	};

	const exportImage = () => {
		const objsInArea = editor.canvas.getObjects().filter((el) => designArea.intersectsWithObject(el));
		onResetPosition();

		editor.canvas.width = editor.canvas.width * editor.canvas.getZoom();
		editor.canvas.height = editor.canvas.height * editor.canvas.getZoom();

		let image = new Image();
		image.crossOrigin = 'anonymous';
		image.src = editor.canvas.toDataURL({objects: objsInArea});
		let w = window.open('');
		w.document.write(image.outerHTML);
	}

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

	useEffect(() => {
		if (!cookies || !cookies.jwt) {
			return;
		}

		const decoded = jwtDecode(cookies.jwt);
		const userId = decoded.id;

		const fetchUser = async () => {
			try {
				const response = await axios.get(
					`${publicRuntimeConfig.API_URL}/api/v1/users/${userId}`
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

	async function onSaveProductName(e: React.ChangeEvent<HTMLInputElement>){
		if (e.target.value === product.name){
			return;
		}

		// only update when having real change
		await updateProductName(product.id, e.target.value);
	}

	return (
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
							value={productName}
							onChange={(e) => setProductName(e.target.value)}
							onBlur={onSaveProductName}
							placeholder='New Product'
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
				</Sider>
				<Layout style={{ background: '#fff', padding: '24px 0' }}>
					<div>
						<button onClick={onResetPosition}>
							Reset position
						</button>
						<button>Crop Image</button>
						<button onClick={addDesignArea}>Add Design Area</button>
						<button onClick={addTestRect}>Add Test Rect</button>
						<button onClick={exportImage}>Export</button>
						<button onClick={onSave}>Save</button>
						<button onClick={toggleClipBound}></button>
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
						<div className='canvas-container'>
							<FabricJSCanvas
								className={styles['editor-canvas']}
								onReady={onReady}
							/>
						</div>
					</Content>
				</Layout>
			</Layout>
		</Layout>
	);
};


// get product design data
async function getProduct(designId: string){
	try {
		const url = `${publicRuntimeConfig.API_URL}/api/v1/products/${designId}`;
		const res = await axios.get(url);

		if (res.data.status === 'success'){
			return res.data.data;
		}
	} catch (err){
		toast.error(err?.response?.data?.message || 'Error fetching Product');
	}
}

// update design name
async function updateProductName(designId: string, newName: string){
	try {
		const url = `${publicRuntimeConfig.API_URL}/api/v1/products/${designId}`;
		const res = await axios.patch(url, {
			name: newName
		});
		
		if (res.data.status === 'success'){
			return res.data.data;
		}
	} catch(err){
		toast.error(err.response?.data?.message || 'Error updating Product name');
	}
}

export default ProtectedRoute(Product);
