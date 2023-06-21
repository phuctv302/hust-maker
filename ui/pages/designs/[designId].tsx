import axios from 'axios';
import { useRouter } from 'next/router';
import { useCookies } from 'react-cookie';
import jwtDecode from 'jwt-decode';
import React, { useState, useEffect } from 'react';
import { useMeasure } from 'react-use';
import { Flex, IconButton, Input } from 'theme-ui';
import { DownloadIcon, LogoIcon, GithubIcon } from '../NavbarIcons';
import { Avatar, Stack } from '@mui/material';

import { fabric } from 'fabric';
import { FabricJSCanvas, useFabricJSEditor } from 'fabricjs-react';
import { io, Socket } from 'socket.io-client';

import { v4 as uuid } from 'uuid';

import styles from './design.module.css';

import { Layout, theme } from 'antd';

import Panel from '../../components/panel/Panel';
import { toast } from 'react-toastify';

const { Header, Content, Sider } = Layout;

interface CanvasObject extends fabric.Object {
	id: string;
	src: string;
	x1: number;
	x2: number;
	y1: number;
	y2: number;
	path: fabric.Point[];
	value: string;
}

interface dataProps {
	id: string;
	data: CanvasObject;
}

const Design: React.FC = () => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	const router = useRouter();
	const [contentRef, { width, height }] = useMeasure();
	const [user, setUser] = useState(null);
	const [cookies, setCookie, removeCookie] = useCookies(['jwt']);
	const [joiners, setJoiners] = useState([]);
	const [design, setDesign] = useState(null);
	const [designName, setDesignName] = useState<string>(design?.name || '');

	const { editor, onReady } = useFabricJSEditor();

	const [color, setColor] = useState<string>('#35363a');
	const [fillColor, setFillColor] = useState<string>('#ffffff');
	const [objects, setObjects] = useState<fabric.Object[]>(
		editor?.canvas._objects
	);
	const [socket, setSocket] = useState<Socket>(null);

	// fetch product data
	useEffect(() => {
		if (!router.isReady){
			return;
		}

		const fetchData = async () => {
			const design = await getDesign(router.query.designId);
			setDesign(design);
			setDesignName(design.name);
		}

		fetchData();
	}, [router.isReady]);

	// loading elements in the first time
	useEffect(() => {
		if (!design || !editor){
			return;
		}
		if(design.elements){
			fabric.util.enlivenObjects(design.elements, (enlivenedObjects: fabric.Object[]) => {
				enlivenedObjects.forEach((object) => {
					object.toJSON = (function (toJSON) {
						return function () {
							return fabric.util.object.extend(toJSON.call(this), {
								id: this.id,
							});
						};
					})(object.toJSON);
					editor.canvas.add(object);
				});
			}, 'fabric');
		}
	}, [design])

	// Socket
	// connect socket
	React.useEffect(() => {
		const newSocket: Socket = io('http://localhost:3001');
		setSocket(newSocket);
		console.log('[x] Socket connected successfully!');

		return () => {
			newSocket.disconnect();
		}
	}, []);

	// collaborative
	useEffect(() => {
		if(!socket || !user){
			return;
		}
		socket.emit('userJoin', user);


		function updateJoiners(users){
			console.log('[x] Update online joiners: ', users);
			setJoiners([...users]);
		}
		
		socket.on('updateOnlineJoiners', updateJoiners);

		return () => {
			socket.off('updateOnlineJoiners', updateJoiners);
		}

	}, [socket, user]);

	useEffect(() => {
		if (!socket || !editor) {
			return;
		}

		// Sync canvas to all client
		function onReceiveFromSocketServer (data: dataProps){
			console.log('Some clients are editing: ', data);

			const objects = editor.canvas.getObjects() as CanvasObject[];
			const receiveObj = data.data;

			if (Array.isArray(receiveObj)) {
				receiveObj.forEach((obj) => {
					const existingObj = objects.find((el) => el.id === obj.id);
					if (existingObj) {
						existingObj.set(obj);
						existingObj.setCoords();
					}
				});
			}

			const existingObj = objects.find((el) => el.id === receiveObj.id);
			if (!existingObj && !receiveObj.removed) {
				fabric.util.enlivenObjects([receiveObj], (enlivenedObjects: fabric.Object[]) => {
					enlivenedObjects.forEach((object) => {
						object.toJSON = (function (toJSON) {
							return function () {
								return fabric.util.object.extend(toJSON.call(this), {
									id: this.id,
								});
							};
						})(object.toJSON);
						editor.canvas.add(object);
					});
				}, 'fabric');
				
			} else {
				if (receiveObj.removed){
					editor.canvas.remove(existingObj);
				}
			}
			editor.canvas.renderAll();
		}
		socket.on('sendDataServer', onReceiveFromSocketServer);

		return () => {
			socket.off('sendDataServer', onReceiveFromSocketServer);
		}
	}, [editor, socket]);

	// add background(product) to canvas
	const addBackground = () => {
		if (!editor || !fabric) {
			return;
		}
		const _test_img =
			'https://thegraphicsfairy.com/wp-content/uploads/2019/02/Anatomical-Heart-Illustration-Black-GraphicsFairy.jpg';

		fabric.Image.fromURL(`http://127.0.0.1:4354/images/products/${design.product.image}`, (image: any) => {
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


	// Set event lister
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		// for objects
		function onAddNewObjectHandler(opt: fabric.IEvent<MouseEvent>): void {
			console.log('[+] New object added');

			const obj = opt.target as CanvasObject;

			if (!obj.id) {
				obj.set('id', uuid());
				obj.toJSON = (function (toJSON) {
					return function () {
						return fabric.util.object.extend(toJSON.call(this), {
							id: this.id,
						});
					};
				})(obj.toJSON);

				console.log('[x] Syncing to all client');
				socket.emit('edit-client', {
					id: design.id,
					data: obj,
				});
			}
		}

		function onObjectMovingHandler(opt: fabric.IEvent): void {
			const selectedObjs = editor.canvas.getActiveObjects();
			const positions = selectedObjs.map((el: CanvasObject) => {
				// calc actual left, top and angle
				el.set({
					originX: 'center',
					originY: 'center',
				});
				const matrix = el.calcTransformMatrix();
				const {translateX: left, translateY: top, angle} = fabric.util.qrDecompose(matrix);

				return {
					id: el.id,
					left,
					top,
				};
			});

			socket.emit('edit-client', {
				id: design.id,
				data: positions,
			});
		}
		
		function onModifyObjectHandler(opt: fabric.IEvent): void {
			console.log('[x] Object modified: ', opt.target);
			
			let selectedObjs = editor.canvas.getActiveObjects();
			let updatedObjs = [];
			updatedObjs = selectedObjs.map((el) => {
					// calc actual left, top and angle
					el.set({
						originX: 'center',
						originY: 'center',
					});
					const matrix = el.calcTransformMatrix();
					let {translateX: left, translateY: top, angle, scaleX, scaleY} = fabric.util.qrDecompose(matrix);

					// let newObj = {
					// 	...el.toObject(['id']),
					// 	left: el.left + opt.target.left + opt.target.width / 2,
					// 	top: el.top + +opt.target.top + opt.target.height / 2,
					// 	angle: el.angle + (el.group ? el.group.angle : 0),
					// };

					let newObj = {
						...el.toObject(['id']),
						left,
						top,
						angle,
						scaleX,
						scaleY
					};

					return newObj;
				});

			socket.emit('edit-client', {
				id: design.id,
				data: updatedObjs,
				cacheObjects: editor.canvas.getObjects()
			});
		}
		
		
		function onObjectRemoveHandler (opt: fabric.IEvent): void {
			console.log('[x] Object removed: ', opt.target);
			
			const obj = opt.target;
			if (obj.removed){
				return; // obj already removed, no sync again
			}
			obj.set('removed', true);
			obj.toJSON = (function(toJSON) {
				return function() {
					return fabric.util.object.extend(toJSON.call(this), {
						id: this.id,
						removed: this.removed 
					});
				};
			})(obj.toJSON);
			
			// sync
			socket.emit('edit-client', {
				id: design.id,
				data: obj,
				cacheObjects: editor.canvas.getObjects()
			})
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

		editor.canvas.on('object:added', onAddNewObjectHandler);
		editor.canvas.on('object:moving', onObjectMovingHandler);
		editor.canvas.on('object:modified', onModifyObjectHandler);
		editor.canvas.on('object:removed', onObjectRemoveHandler);

		editor.canvas.on('mouse:wheel', zoomHandler);
		editor.canvas.on('mouse:down', clickHandler.bind(editor.canvas));
		editor.canvas.on('mouse:move', dragHandler.bind(editor.canvas));
		editor.canvas.on('mouse:up', releaseHandler.bind(editor.canvas));

		// editor.canvas.renderAll();
		return () => {
			editor.canvas.off('object:modified', onModifyObjectHandler);
			editor.canvas.off('object:added', onAddNewObjectHandler);
			editor.canvas.off('object:moving', onObjectMovingHandler);
			editor.canvas.off('object:modified', onModifyObjectHandler);
			editor.canvas.off('object:removed', onObjectRemoveHandler);

			editor.canvas.off('mouse:wheel', zoomHandler);
			editor.canvas.off('mouse:down', clickHandler.bind(editor.canvas));
			editor.canvas.off('mouse:move', dragHandler.bind(editor.canvas));
			editor.canvas.off('mouse:up', releaseHandler.bind(editor.canvas));
		};
	}, [editor]);

	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		// addClipBound();
	}, [editor]);

	// change color of line (stroke)
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		editor.setStrokeColor(color);

		setObjects([...editor.canvas._objects]);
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

		// setObjects([...editor.canvas._objects]);
	}, [fillColor]);

	// init editor canvas
	useEffect(() => {
		if (!editor || !fabric || !design) {
			return;
		}

		editor.canvas.setWidth(width);
		editor.canvas.setHeight(height);
		addBackground();
		fabric.Object.prototype.borderColor = '#7d2ae8';
		fabric.Object.prototype.cornerColor = '#ffffff';
		fabric.Object.prototype.cornerStyle = 'circle';
	  	fabric.Object.prototype.transparentCorners = false;
	}, [design, editor, editor?.canvas.backgroundImage, height, width]);

	// TODO: Handler resize




	const onClear = () => {
		editor.deleteAll();

		setObjects([...editor.canvas._objects]);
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
	const onExport = () => {
		onResetPosition();

		editor.canvas.width = editor.canvas.width * editor.canvas.getZoom();
		editor.canvas.height = editor.canvas.height * editor.canvas.getZoom();

		let image = new Image();
		image.crossOrigin = 'anonymous';
		image.src = editor.canvas.toDataURL();
		let w = window.open('');
		w.document.write(image.outerHTML);
	};
	function exportCanvasAsSVG() {
		// Export the canvas as SVG
		const svgData = editor.canvas.toSVG();
	  
		// Create a download link for the SVG file
		const downloadLink = document.createElement('a');
		downloadLink.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgData)}`;
		downloadLink.download = 'canvas.svg';
		downloadLink.click();
	  }
	  function exportCanvasAsJSON() {
		// Export the canvas as JSON
		const jsonData = JSON.stringify(editor.canvas.toJSON(), null, 2);
	  
		// Create a download link for the JSON file
		const downloadLink = document.createElement('a');
		downloadLink.href = `data:text/json;charset=utf-8,${encodeURIComponent(jsonData)}`;
		downloadLink.download = 'canvas.json';
		downloadLink.click();
	  }
	const logObject = () => {
		const object = editor.canvas.getActiveObject();
		console.log('[x] Log object: ', object);

		navigator.clipboard.writeText(JSON.stringify(object, null, '\t'));
	}

	const downloadImage = () => {
		//@ts-ignore
		// const workarea = canvas.getObjects().find(obj => obj.id === 'workarea')
		// const data = canvas?.toDataURL({
		//   multiplier: 3,
		//   top: workarea.top,
		//   left: workarea.left,
		//   height: workarea.height,
		//   width: workarea.width,
		// })
		// if (data) {
		//   const a = document.createElement('a')
		//   a.href = data
		//   a.download = 'drawing.png'
		//   a.click()
		// }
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

				const existedUser = joiners.find(el => el && el.id == curUser.id);
				if (!existedUser){
					joiners.push(curUser);
					console.log(joiners);
					setJoiners([...joiners]);
				}
			} catch (error) {
				console.error(error)
			}
		};
		fetchUser();
	}, [cookies]);

	if (!user) {
		return <div>Loading user ...</div>;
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

	function onChangeDesignName(e: React.ChangeEvent<HTMLInputElement>){
		setDesignName(e.target.value);
	}

	async function onSaveDesignName(e: React.ChangeEvent<HTMLInputElement>){
		if (e.target.value === design.name){
			return;
		}

		// only update when having real change
		await updateDesignName(design.id, e.target.value);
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
							value={designName}
							onChange={onChangeDesignName}
							onBlur={onSaveDesignName}
							placeholder='New template'
						/>
					</Flex>

					<Flex sx={{ alignItems: 'center', columnGap: 5 }}>
						<Flex sx={{alignItems:'center'}}>
							{joiners.map((el, ind) => {
								if (!el){
									return <div key={ind}></div>
								}

								return (
									<Avatar key={ind} {...stringAvatar(el.name)}/>
								)
							})}
						</Flex>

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
					<Panel editor={editor} />
				</Sider>
				<Layout style={{ background: '#fff', padding: '24px 0' }}>
					<div>
						<button onClick={onResetPosition}>
							Reset position
						</button>

						<button onClick={onClear}>Clear all</button>
						<button onClick={onDelete}>Delete</button>
						<button>Crop Image</button>
						<button onClick={onExport}>Export</button>
						<button onClick={exportCanvasAsSVG}>Export SVG</button>
						<button onClick={exportCanvasAsJSON}>Export JSON</button>
						<button onClick={logObject}>logObject</button>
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
	);
};

// get product design data
async function getDesign(designId: string){
	try {
		const url = `http://127.0.0.1:4354/api/v1/designs/${designId}`;
		const res = await axios.get(url);

		if (res.data.status === 'success'){
			return res.data.data;
		}
	} catch (err){
		toast.error(err?.response?.data?.message || 'Error fetching Product');
	}
}

// update design name
async function updateDesignName(designId: string, newName: string){
	try {
		const url = `http://127.0.0.1:4354/api/v1/designs/${designId}`;
		const res = await axios.patch(url, {
			name: newName
		});
		
		if (res.data.status === 'success'){
			return res.data.data;
		}
	} catch(err){
		toast.error(err.response?.data?.message || 'Error updating Design name');
	}
}

export default Design;
