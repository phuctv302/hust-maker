import React, { useContext, useState, useEffect } from 'react';
import {connect} from 'react-redux';
import { fabric } from 'fabric';
import { toast } from 'react-toastify';

import { Flex, Box } from 'theme-ui';


import FabricCanvasContext from '../canvas/CanvasContext';
import { useAppSelector } from '../../store/hooks';
import { RootState } from '../../store/store';

import ShapeTool from './ShapeTool';
import ImageTool from './ImageTool';
import TextTool from './TextTool';

interface CanvasRefProps {
	current: fabric.Canvas
}

interface ToolboxProps {
	selectedObjectType: string;
}

const Toolbox: React.FC<ToolboxProps> = ({selectedObjectType}) => {
	const [color, setColor] = useState<string>('#35363a');
	const [fillColor, setFillColor] = useState<string>('#ffffff');

	const canvas: CanvasRefProps = useContext(FabricCanvasContext);

	// change color inside element (fill)
	useEffect(() => {
		if (!canvas  || !fabric) {
			return;
		}

		const selectedObjs = canvas.current.getActiveObjects();
		selectedObjs.forEach((el) => {
			el.set('fill', fillColor);
		});

		canvas.current.requestRenderAll();

		canvas.current.fire('object:modified', {
			target: selectedObjs[0]?.group
				? selectedObjs[0].group
				: selectedObjs,
		});

		// setObjects([...canvas.current._objects]);
	}, [fillColor]);

	const onDelete = () => {
		const objs = canvas.current.getActiveObjects();

		objs.forEach((el) => {
			canvas.current.remove(el);
		});

		// clear the selection
		canvas.current.discardActiveObject();
		canvas.current.requestRenderAll();
	};
	const onResetPosition = () => {

		const container = canvas.current.wrapperEl.parentNode;
		const containerWidth = container.offsetWidth;
		const containerHeight = container.offsetHeight;
		const canvasWidth = canvas.current.width;
		const canvasHeight = canvas.current.height;

		// Calculate the position to center the canvas horizontally
		const horizontalOffset = (containerWidth - canvasWidth) / 2;

		// Calculate the position to center the canvas vertically
		const verticalOffset = (containerHeight - canvasHeight) / 2;

		// Set the canvas position
		canvas.current.setZoom(1);
		canvas.current.absolutePan(
			new fabric.Point(horizontalOffset, verticalOffset)
		);
	};
	const onExport = () => {
		onResetPosition();

		canvas.current.width = canvas.current.width * canvas.current.getZoom();
		canvas.current.height = canvas.current.height * canvas.current.getZoom();

		let image = new Image();
		image.crossOrigin = 'anonymous';
		image.src = canvas.current.toDataURL();
		let w = window.open('');
		w.document.write(image.outerHTML);
	};
	function exportCanvasAsSVG() {
		// Export the canvas as SVG
		const svgData = canvas.current.toSVG();

		// Create a download link for the SVG file
		const downloadLink = document.createElement('a');
		downloadLink.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
			svgData
		)}`;
		downloadLink.download = 'canvas.svg';
		downloadLink.click();
	}
	function exportCanvasAsJSON() {
		// Export the canvas as JSON
		const jsonData = JSON.stringify(canvas.current.toJSON(), null, 2);

		// Create a download link for the JSON file
		const downloadLink = document.createElement('a');
		downloadLink.href = `data:text/json;charset=utf-8,${encodeURIComponent(
			jsonData
		)}`;
		downloadLink.download = 'canvas.json';
		downloadLink.click();
	}
	const logObject = () => {
		// const object = canvas.current.getActiveObject();
		// console.log('[x] Log object: ', object);

		// navigator.clipboard.writeText(JSON.stringify(object, null, '\t'));

		console.log(canvas);
	};

	const objectType = useAppSelector(state => state.canvas.objectType);
	const logType = () => {
		toast(objectType);
		console.log(selectedObjectType);
	}

	let displayTool: JSX.Element;
	switch (selectedObjectType) {
		case 'shape':
			displayTool = <ShapeTool />
			break;
		case 'image':
			displayTool = <ImageTool />
			break;
		case 'textbox':
			displayTool = <TextTool />
			break;

		default:
			break;
	}

	return (
		<Flex padding={10} bg='#fff' sx={{alignItems: 'center', justifyContent: 'space-around', height: '50px'}}>
			{displayTool}
		</Flex>
	);
};

const mapStateToProps = (state: RootState) => {
	return {
		selectedObjectType: state.canvas.objectType,
	}
}

export default connect(mapStateToProps)(Toolbox);
