import React, { useState, useEffect } from 'react';
import { fabric } from 'fabric';
import { FabricJSCanvas, useFabricJSEditor } from 'fabricjs-react';

import io from 'socket.io-client';

import styles from './designs.module.css';

export default function Designs() {
	const { editor, onReady } = useFabricJSEditor();

	const [color, setColor] = useState('#35363a');
	const [fillColor, setFillColor] = useState('#ffffff');
	const [objects, setObjects] = useState(editor?.canvas._objects);

	// Socket
	const socketRef = React.useRef();
	React.useEffect(() => {
		socketRef.current = io.connect('http://localhost:3001');

		return () => {
			socketRef.current.disconnect();
		};
	}, []);

	React.useEffect(() => {
		socketRef.current.emit('edit-client', {
			id: '6402b8a69c9ec231540921fd',
			elements: objects,
		});
	}, [objects]);

	const addBackground = () => {
		if (!editor || !fabric) {
			return;
		}

		fabric.Image.fromURL(
			'https://thegraphicsfairy.com/wp-content/uploads/2019/02/Anatomical-Heart-Illustration-Black-GraphicsFairy.jpg',
			(image: any) => {
				editor.canvas.setBackgroundImage(
					image,
					editor.canvas.renderAll.bind(editor.canvas)
				);
			}
		);
	};

	// change size of background (product)
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		editor.canvas.on('object:modified', function (opt) {
			setObjects([...editor.canvas._objects]);
		});

		editor.canvas.on('mouse:wheel', function (opt) {
			var delta = opt.e.deltaY;
			var zoom = editor.canvas.getZoom();
			zoom *= 0.999 ** delta;
			if (zoom > 20) zoom = 20;
			if (zoom < 0.01) zoom = 0.01;
			editor.canvas.zoomToPoint(
				{ x: opt.e.offsetX, y: opt.e.offsetY },
				zoom
			);
			opt.e.preventDefault();
			opt.e.stopPropagation();
		});

		// on click
		editor.canvas.on('mouse:down', function (opt) {
			var evt = opt.e;
			if (evt.ctrlKey === true) {
				this.isDragging = true;
				this.selection = false;
				this.lastPosX = evt.clientX;
				this.lastPosY = evt.clientY;
			}
		});

		editor.canvas.on('mouse:move', function (opt) {
			if (this.isDragging) {
				var e = opt.e;
				var vpt = this.viewportTransform;
				vpt[4] += e.clientX - this.lastPosX;
				vpt[5] += e.clientY - this.lastPosY;
				this.requestRenderAll();
				this.lastPosX = e.clientX;
				this.lastPosY = e.clientY;
			}
		});

		// on release click
		editor.canvas.on('mouse:up', function (opt) {
			// on mouse up we want to recalculate new interaction
			// for all objects, so we call setViewportTransform
			this.setViewportTransform(this.viewportTransform);
			this.isDragging = false;
			this.selection = true;
		});

		editor.canvas.renderAll();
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

		editor.setFillColor(fillColor);

		setObjects([...editor.canvas._objects]);
	}, [fillColor]);

	// init editor canvas
	useEffect(() => {
		if (!editor || !fabric) {
			return;
		}

		editor.canvas.setWidth(500);
		editor.canvas.setHeight(500);
		addBackground();
	}, [editor?.canvas.backgroundImage]);

	// add elements
	const onAddCircle = () => {
		editor.addCircle();
		editor.addLine();

		setObjects([...editor.canvas._objects]);
	};
	const onAddRectangle = () => {
		editor.addRectangle();

		setObjects([...editor.canvas._objects]);
	};
	const onAddText = () => {
		editor.addText('Tran Phuc');
		console.log(editor.addText);

		setObjects([...editor.canvas._objects]);
	};
	const onToggleDraw = () => {
		editor.canvas.isDrawingMode = !editor.canvas.isDrawingMode;
	};
	const onToggleBrush = () => {
		editor.canvas.freeDrawingBrush.width === 12
			? (editor.canvas.freeDrawingBrush.width = 1)
			: (editor.canvas.freeDrawingBrush.width = 12);
	};
	const onClear = () => {
		editor.deleteAll();

		setObjects([...editor.canvas._objects]);
	};
	const onDelete = () => {
		editor.deleteSelected();

		setObjects([...editor.canvas._objects]);
	};

	return (
		<div>
			<div>
				<button onClick={onAddCircle}>Add Circle</button>
				<button onClick={onAddRectangle}>Add Rectangle</button>
				<button onClick={onAddText}>Add Text</button>
				<button onClick={onToggleDraw}>Toggle Draw</button>
				<button onClick={onToggleBrush}>Toggle Brush</button>
				<button onClick={onClear}>Clear all</button>
				<button onClick={onDelete}>Delete</button>
				<button>Crop Image</button>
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
			<div style={{ border: `3px solid green`, width: '100%', height: '100%'}}>
				<FabricJSCanvas
					className={styles['editor-canvas']}
					onReady={onReady}
				/>
			</div>
		</div>
	);
}
