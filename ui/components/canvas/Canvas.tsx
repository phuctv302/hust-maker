import React, { useContext, useCallback, useEffect } from 'react';
import axios from 'axios';
import { fabric } from 'fabric';
import { io, Socket } from 'socket.io-client';
import { v4 as uuid } from 'uuid';
import ResizeObserver from 'resize-observer-polyfill';
import { toast } from 'react-toastify';

import FabricCanvasContext from './CanvasContext';
import { SocketContext } from '../../pages/designs/[designId]';
import CanvasUtil from '../../utils/canvas';

interface CanvasProps {
	design: any;
}

interface CanvasObject extends fabric.Object {
	id: string;
	src: string;
	x1: number;
	x2: number;
	y1: number;
	y2: number;
	path: fabric.Point[];
	value: string;
	removed: boolean;
}

interface dataProps {
	id: string;
	data: CanvasObject;
}

interface CanvasRefProps {
	current: fabric.Canvas;
}

const Canvas: React.FC<CanvasProps> = ({ design }) => {
	const fabricRef = useFabricCanvas();
	const canvas: CanvasRefProps = useContext(FabricCanvasContext);
	const socket: Socket = useContext(SocketContext);

	// collaborative sync
	useEffect(() => {
		if (!socket) {
			return;
		}

		// Sync canvas to all client
		function onReceiveFromSocketServer(data: dataProps) {
			console.log('Some clients are editing: ', data);

			const objects = canvas.current.getObjects() as CanvasObject[];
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
				fabric.util.enlivenObjects(
					[receiveObj],
					(enlivenedObjects: fabric.Object[]) => {
						enlivenedObjects.forEach((object) => {
							object.toJSON = (function (toJSON) {
								return function () {
									return fabric.util.object.extend(
										toJSON.call(this),
										{
											id: this.id,
										}
									);
								};
							})(object.toJSON);
							canvas.current.add(object);
						});
					},
					'fabric'
				);
			} else {
				if (receiveObj.removed) {
					canvas.current.remove(existingObj);
				}
			}
			canvas.current.renderAll();
		}
		socket.on('sendDataServer', onReceiveFromSocketServer);

		return () => {
			socket.off('sendDataServer', onReceiveFromSocketServer);
		};
	}, [socket]);

	// Set event lister
	useEffect(() => {
		if (!canvas.current || !fabric) {
			return;
		}

		// for objects
		function onAddNewObjectHandler(opt: fabric.IEvent<MouseEvent>): void {
			console.log('[+] New object added');

			const obj = opt.target as CanvasObject;
			obj.originX = 'center';
			obj.originY = 'center';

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

		function onMovingObjectHandler(opt: fabric.IEvent): void {
			const selectedObjs = canvas.current.getActiveObjects();
			const positions = selectedObjs.map((el: CanvasObject) => {
				// calc actual left, top and angle
				el.set({
					originX: 'center',
					originY: 'center',
				});
				const matrix = el.calcTransformMatrix();
				const {
					translateX: left,
					translateY: top,
					angle,
				} = fabric.util.qrDecompose(matrix);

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

			let selectedObjs = canvas.current.getActiveObjects();
			let updatedObjs = [];
			updatedObjs = selectedObjs.map((el) => {
				// calc actual left, top and angle
				el.set({
					originX: 'center',
					originY: 'center',
				});
				const matrix = el.calcTransformMatrix();
				let {
					translateX: left,
					translateY: top,
					angle,
					scaleX,
					scaleY,
				} = fabric.util.qrDecompose(matrix);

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
					scaleY,
				};

				return newObj;
			});

			socket.emit('edit-client', {
				id: design.id,
				data: updatedObjs,
				cacheObjects: canvas.current.getObjects(),
			});
		}

		function onObjectRemoveHandler(opt: fabric.IEvent): void {
			console.log('[x] Object removed: ', opt.target);

			const obj = opt.target as CanvasObject;
			if (obj.removed) {
				return; // obj already removed, no sync again
			}
			obj.set('removed', true);
			obj.toJSON = (function (toJSON) {
				return function () {
					return fabric.util.object.extend(toJSON.call(this), {
						id: this.id,
						removed: this.removed,
					});
				};
			})(obj.toJSON);

			// sync
			socket.emit('edit-client', {
				id: design.id,
				data: obj,
				cacheObjects: canvas.current.getObjects(),
			});
		}

		// for canvas
		const zoomHandler = (opt: fabric.IEvent<WheelEvent>): void => {
			var delta = opt.e.deltaY; // > 0 (zoom in); < 0 (zoom out)
			var zoom = canvas.current.getZoom();
			zoom *= 0.999 ** delta;
			if (zoom > 5) zoom = 5;
			if (zoom < 1) zoom = 1;

			canvas.current.zoomToPoint(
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

		canvas.current.on('object:added', onAddNewObjectHandler);
		canvas.current.on('object:moving', onMovingObjectHandler);
		canvas.current.on('object:modified', onModifyObjectHandler);
		canvas.current.on('object:removed', onObjectRemoveHandler);

		canvas.current.on('mouse:wheel', zoomHandler);
		canvas.current.on('mouse:down', clickHandler.bind(canvas.current));
		canvas.current.on('mouse:move', dragHandler.bind(canvas.current));
		canvas.current.on('mouse:up', releaseHandler.bind(canvas.current));

		// canvas.current.renderAll();
		return () => {
			canvas.current.off('object:modified', onModifyObjectHandler);
			canvas.current.off('object:added', onAddNewObjectHandler);
			canvas.current.off('object:moving', onMovingObjectHandler);
			canvas.current.off('object:modified', onModifyObjectHandler);
			canvas.current.off('object:removed', onObjectRemoveHandler);

			canvas.current.off('mouse:wheel', zoomHandler);
			canvas.current.off('mouse:down', clickHandler.bind(canvas.current));
			canvas.current.off('mouse:move', dragHandler.bind(canvas.current));
			canvas.current.off('mouse:up', releaseHandler.bind(canvas.current));
		};
	}, [canvas.current]);

	// loading elements in the first time
	useEffect(() => {
		if (!canvas.current || !design) {
			return;
		}
		if (design.elements) {
			fabric.util.enlivenObjects(
				design.elements,
				(enlivenedObjects: fabric.Object[]) => {
					enlivenedObjects.forEach((object) => {
						object.toJSON = (function (toJSON) {
							return function () {
								return fabric.util.object.extend(
									toJSON.call(this),
									{
										id: this.id,
										remove: this.remove,
									}
								);
							};
						})(object.toJSON);
						canvas.current.add(object);
					});
				},
				'fabric'
			);
		}
	}, [canvas.current, design]);

	// add background(product) to canvas
	const addBackground = () => {
		if (!canvas.current || !fabric) {
			return;
		}
		const _test_img =
			'https://thegraphicsfairy.com/wp-content/uploads/2019/02/Anatomical-Heart-Illustration-Black-GraphicsFairy.jpg';

		fabric.Image.fromURL(
			`http://127.0.0.1:4354/images/products/${design.product.image}`,
			(image: fabric.Image) => {
				let scaleX = canvas.current.getWidth() / image.width;
				let scaleY = canvas.current.getHeight() / image.height;
				if (image.height >= image.width) {
					scaleX = scaleY;
					if (canvas.current.getWidth() < image.width * scaleX) {
						scaleX =
							scaleX *
							(canvas.current.getWidth() /
								(image.width * scaleX));
					}
				} else {
					scaleY = scaleX;
					if (canvas.current.getHeight() < image.height * scaleX) {
						scaleX =
							scaleX *
							(canvas.current.getHeight() /
								(image.height * scaleX));
					}
				}

				canvas.current.setBackgroundImage(
					image,
					canvas.current.renderAll.bind(canvas.current)
				);

				// TODO: center the background image
				canvas.current.setWidth(image.width);
				canvas.current.zoomToPoint(new fabric.Point(image.left, image.top), scaleX);


				canvas.current.renderAll();
			},
			{ crossOrigin: 'anonymous' }
		);
	};

	// init editor canvas
	useEffect(() => {
		if (!canvas.current || !fabric || !design) {
			return;
		}

		canvas.current.setWidth(
			canvas.current.wrapperEl.parentNode.offsetWidth
		);
		canvas.current.setHeight(
			canvas.current.wrapperEl.parentNode.offsetHeight
		);
		canvas.current.backgroundColor = '#fff'

		// canvas.current.setDimensions({width: 1, height: 1}, {cssOnly: true});
		addBackground();
		fabric.Object.prototype.borderColor = '#7d2ae8';
		fabric.Object.prototype.cornerColor = '#ffffff';
		fabric.Object.prototype.cornerStyle = 'circle';
		fabric.Object.prototype.transparentCorners = false;
	}, [design]);

	// TODO: Handler resize
	useEffect(() => {
		if (!canvas.current || !fabric) {
			return;
		}

		const canvasParent = canvas.current.wrapperEl.parentNode;
		const resizeObserver = new ResizeObserver(
			(entries: ResizeObserverEntry[]) => {
				const { width = 0, height = 0 } =
					(entries[0] && entries[0].contentRect) || {};
				canvas.current.setWidth(width).setHeight(height);
				let imageBackground: fabric.Image =
					canvas.current.backgroundImage;
				if (imageBackground) {
					let scaleX = width / imageBackground.width;
					let scaleY = height / imageBackground.height;
					if (imageBackground.height >= imageBackground.width) {
						scaleX = scaleY;
						if (
							canvas.current.getWidth() <
							imageBackground.width * scaleX
						) {
							scaleX =
								scaleX *
								(canvas.current.getWidth() /
									(imageBackground.width * scaleX));
						}
					} else {
						scaleY = scaleX;
						if (
							canvas.current.getHeight() <
							imageBackground.height * scaleX
						) {
							scaleX =
								scaleX *
								(canvas.current.getHeight() /
									(imageBackground.height * scaleX));
						}
					}

					canvas.current.zoomToPoint(
						new fabric.Point(
							imageBackground.left,
							imageBackground.top
						),
						scaleX
					);
					canvas.current.renderAll();
				}
			}
		);
		resizeObserver.observe(canvasParent);

		return () => {
			resizeObserver.disconnect();
		};

		// new ResizeObserver(() => {
		// 	canvas.current.setWidth(canvasParent.offsetWidth);
		// 	canvas.current.setHeight(canvasParent.offsetHeight);
		// 	canvas.current.backgroundImage?.scaleToWidth(canvas.current.width);
		// 	canvas.current.backgroundImage?.scaleToHeight(canvas.current.height);
		// 	canvas.current.backgroundImage?.center();

		// 	const canvasWidth = canvas.current.getWidth();
		// 	const canvasHeight = canvas.current.getHeight();
		// 	const cssWidth = Math.min(canvasParent.offsetWidth, canvasWidth);
		// 	const ratio = canvasWidth / canvasParent.offsetWidth;

		// 	fabric.Object.prototype.set({
		// 		cornerSize: ratio * 10,
		// 		borderScaleFactor: ratio,
		// 	});

		// 	fabric.Object.prototype.controls.mtr.offsetY = -25 * ratio;

		// 	canvas.current
		// 		.setDimensions(
		// 			{
		// 				width: cssWidth + 'px',
		// 				height: cssWidth / (canvasWidth / canvasHeight) + 'px',
		// 			},
		// 			{ cssOnly: true }
		// 		)
		// 		.requestRenderAll();

		// }).observe(canvasParent);
	}, []);

	return <canvas ref={fabricRef}></canvas>;
};

const useFabricCanvas = () => {
	const canvas: CanvasRefProps = useContext(FabricCanvasContext);
	const fabricRef = useCallback((element) => {
		if (!element) {
			return canvas.current?.dispose();
		}

		canvas.current = new fabric.Canvas(element, {
			backgroundColor: '#eee',
		});
	}, []);

	return fabricRef;
};

export default Canvas;
export { useFabricCanvas, Canvas };
