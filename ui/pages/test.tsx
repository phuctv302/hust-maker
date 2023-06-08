import axios from 'axios';
import { useRouter } from 'next/router';
import { useCookies } from 'react-cookie';
import jwtDecode from 'jwt-decode';
import React, { useState, useEffect } from 'react';
import { useMeasure } from 'react-use';
import { Flex, IconButton, Input } from 'theme-ui';
import { DownloadIcon, LogoIcon, GithubIcon } from './NavbarIcons';
import { Avatar, Stack } from '@mui/material';

import { fabric } from 'fabric';
import { FabricJSCanvas, useFabricJSEditor } from 'fabricjs-react';
import { io, Socket } from 'socket.io-client';

import { v4 as uuid } from 'uuid';

import styles from './test.module.css';

import { Layout, theme } from 'antd';

import Panel from '../components/panel/Panel';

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

const Test: React.FC = () => {
	const {
		token: { colorBgContainer },
	} = theme.useToken();

	const router = useRouter();
	const [contentRef, { width, height }] = useMeasure();
	const [user, setUser] = useState(null);
	const [cookies, setCookie, removeCookie] = useCookies(['jwt']);
	const [joiners, setJoiners] = useState([]);

	const { editor, onReady } = useFabricJSEditor();

	const [color, setColor] = useState<string>('#35363a');
	const [fillColor, setFillColor] = useState<string>('#ffffff');
	const [objects, setObjects] = useState<fabric.Object[]>(
		editor?.canvas._objects
	);
	const [socket, setSocket] = useState<Socket>(null);

	// Socket
	// connect socket
	React.useEffect(() => {
		const newSocket: Socket = io('http://localhost:3001');
		setSocket(newSocket);
		console.log('[x] Socket connected successfully!');
		
	}, []);

	// collaborative
	useEffect(() => {
		if(!socket || !user){
			return;
		}

		socket.emit('userJoin', user);

		const emitUserLeftEvent = () => {
			window.alert('Are u sure?');
			socket.emit('userLeave', user);
		};
		router.events.on('routeChangeStart', emitUserLeftEvent);
		window.addEventListener('beforeunload', emitUserLeftEvent);

		socket.on('updatedJoiners', data => {
			function filterUniqueByKey(arr, key = 'id') {
				return [...new Map(arr.map((item) => [item[key], item])).values()];
			}
			const updatedJoiners = filterUniqueByKey([...new Set([...joiners, ...data])], 'id');
			setJoiners([...updatedJoiners]);
		});

		socket.on('userJoined', (data: any) => {
			console.log(`[x] User ${data.name} joined`);
			const existedUser = joiners.find(el => el && el.id == data.id);
			if (!existedUser){
				joiners.push(data);
				setJoiners([...joiners]);

				socket.emit('updateJoiners', joiners);
			}
		});

		socket.on('userLeft', data => {
			console.log(`[x] User ${data.name} left`);
			setJoiners([...joiners.filter((el) => el && el.id != data.id)]);
		});

	}, [socket, user]);

	useEffect(() => {
		if (!socket || !editor) {
			return;
		}

		// Sync canvas to all client
		socket.on('sendDataServer', (data: dataProps) => {
			console.log('Some clients are editing: ', data);
			// solution 1:
			// editor.deleteAll();
			// const fabricObjects =  data.elements.map((el) => {
			// 	switch (el.type) {
			// 		case 'rect':
			// 			return new fabric.Rect(el);

			// 		default:
			// 			break;
			// 	}
			// });
			// fabricObjects.forEach((el) => {
			// 	editor.canvas.add(el);
			// });
			// editor.canvas.renderAll();

			// solution 2:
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
			console.log(receiveObj.type);

			const existingObj = objects.find((el) => el.id === receiveObj.id);
			if (!existingObj && !receiveObj.removed) {
				switch (receiveObj.type) {
					case 'rect':
						editor.canvas.add(new fabric.Rect(receiveObj));
						break;
					case 'circle':
						editor.canvas.add(new fabric.Circle(receiveObj));
						break;
					case 'triangle':
						editor.canvas.add(new fabric.Triangle(receiveObj));
						break;
					case 'line':
						const { x1, x2, y1, y2 } = receiveObj;
						// TODO: wrong position on sync
						editor.canvas.add(
							new fabric.Line([x1, y1, x2, y2], receiveObj)
						);
						break;
					case 'image':
						console.log('New image: ', receiveObj);
						fabric.Image.fromURL(receiveObj.src, function (img) {
							img.set({ ...receiveObj });
							editor.canvas.add(img);
						});
						break;
					case 'textbox':
						editor.canvas.add(
							new fabric.Textbox(receiveObj.value, receiveObj)
						);
						break;
					case 'path':
						editor.canvas.add(
							new fabric.Path(receiveObj.path, receiveObj)
						);
						console.log(receiveObj);
						break;
					default:
						break;
				}
			} else {
				if (receiveObj.removed){
					console.log('hierrr');
					editor.canvas.remove(existingObj);
				}
			}
			editor.canvas.renderAll();
		});
	}, [editor, socket]);

	// send updated data to socket server
	// We will update db in that socket server
	// React.useEffect(() => {
	// 	if (!socket || !objects || !objects.length){
	// 		return;
	// 	}

	// 	socket.emit('edit-client', {
	// 		id: '6402b8a69c9ec231540921fd',
	// 		elements: objects,
	// 	});
	// }, [socket, objects]);

	// add background(product) to canvas
	const addBackground = () => {
		if (!editor || !fabric) {
			return;
		}
		const _test_img =
			'https://thegraphicsfairy.com/wp-content/uploads/2019/02/Anatomical-Heart-Illustration-Black-GraphicsFairy.jpg';

		fabric.Image.fromURL('/products/mug.png', (image: any) => {
			editor.canvas.setBackgroundImage(
				image,
				editor.canvas.renderAll.bind(editor.canvas)
			);
		});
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

	// update canvas size based on content size
	// useEffect(() => {
	// 	if (!width || !height) {
	// 		return;
	// 	}

	// 	if (!editor || !fabric) {
	// 		return;
	// 	}

	// 	const preWidth = editor.canvas.width;
	// 	const preHeight = editor.canvas.height;

	// 	// event when width or height of canvas changes
	// 	editor.canvas.on('after:render', function(opt){
	// 		if (preWidth === width && preHeight === height){
	// 			return;
	// 		}

	// 		console.log('canvas resizing');
	// 		const scaleVal = height / preHeight;
	// 	});

	// 	editor.canvas.setWidth(width);
	// 	editor.canvas.setHeight(height);

	// }, [width, height, editor]);

	// Set event lister
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		// for objects
		function onModifyObjectHandler(opt: fabric.IEvent<MouseEvent>): void {
			setObjects([...editor.canvas._objects]);
		}
		editor.canvas.on('object:modified', onModifyObjectHandler);

		function onAddNewObjectHandler(opt: fabric.IEvent<MouseEvent>): void {
			console.log('[+] New object added');

			const obj = opt.target as CanvasObject;

			if (!obj.id) {
				console.log('hier');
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
					id: '6402b8a69c9ec231540921fd',
					data: obj,
					cacheObjects: editor.canvas.getObjects()
				});
			}
		}
		editor.canvas.on('object:added', onAddNewObjectHandler);

		function onObjectMovingHandler(opt: fabric.IEvent): void {
			const selectedObjs = editor.canvas.getActiveObjects();
			const positions = selectedObjs.map((el: CanvasObject) => {
				// get new position (calculate depend on canvas)
				let position = {
					left: el.left,
					top: el.top,
				};
				if (selectedObjs.length > 1) {
					position = {
						left: el.left + opt.target.left + opt.target.width / 2,
						top: el.top + opt.target.top + opt.target.height / 2,
					};
				}

				return {
					id: el.id,
					left: position.left,
					top: position.top,
				};
			});

			socket.emit('edit-client', {
				id: '6402b8a69c9ec231540921fd',
				data: positions,
				cacheObjects: editor.canvas.getObjects()
			});
		}
		editor.canvas.on('object:moving', onObjectMovingHandler);

		function _onModifyObjectHandler(opt: fabric.IEvent): void {
			console.log('[x] Object modified: ', opt.target);

			let selectedObjs = editor.canvas.getActiveObjects();
			let updatedObjs = [];
			if (selectedObjs.length > 1) {
				updatedObjs = selectedObjs.map((el) => {
					let newObj = {
						...el.toObject(['id']),
						left: el.left + opt.target.left + opt.target.width / 2,
						top: el.top + +opt.target.top + opt.target.height / 2,
						angle: el.angle + (el.group ? el.group.angle : 0),
					};

					return newObj;
				});
			} else {
				updatedObjs = selectedObjs;
			}

			socket.emit('edit-client', {
				id: '6402b8a69c9ec231540921fd',
				data: updatedObjs,
				cacheObjects: editor.canvas.getObjects()
			});
		}
		editor.canvas.on('object:modified', _onModifyObjectHandler);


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
				id: '6402b8a69c9ec231540921fd',
				data: obj,
				cacheObjects: editor.canvas.getObjects()
			})
		}
		editor.canvas.on('object:removed', onObjectRemoveHandler);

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
		editor.canvas.on('mouse:wheel', zoomHandler);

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
		editor.canvas.on('mouse:down', clickHandler.bind(editor.canvas));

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
		editor.canvas.on('mouse:move', dragHandler.bind(editor.canvas));

		// on release click
		function releaseHandler(opt: fabric.IEvent<MouseEvent>): void {
			// on mouse up we want to recalculate new interaction
			// for all objects, so we call setViewportTransform
			this.setViewportTransform(this.viewportTransform);
			this.isDragging = false;
			this.selection = true;
		}
		editor.canvas.on('mouse:up', releaseHandler.bind(editor.canvas));

		// editor.canvas.renderAll();
		return () => {
			editor.canvas.off('object:modified', onModifyObjectHandler);
			editor.canvas.off('object:added', onAddNewObjectHandler);
			editor.canvas.off('object:moving', onObjectMovingHandler);
			editor.canvas.off('object:modified', _onModifyObjectHandler);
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
		if (!editor || !fabric) {
			return;
		}

		editor.canvas.setWidth(width);
		editor.canvas.setHeight(height);
		addBackground();
	}, [editor, editor?.canvas.backgroundImage, height, width]);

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

	const [designName, setDesignName] = useState<string>('My first Design');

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

export default Test;
