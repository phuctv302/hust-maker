import React, { useContext, useState, useEffect, RefObject } from 'react';
import { connect } from 'react-redux';
import { fabric } from 'fabric';
import { toast } from 'react-toastify';
import Button from '@mui/material/Button';

import {
	CDropdown,
	CDropdownToggle,
	CDropdownMenu,
	CDropdownItem,
} from '@coreui/react';
import { Flex, Box } from 'theme-ui';

import FabricCanvasContext from '../canvas/CanvasContext';
import { useAppSelector } from '../../store/hooks';
import { RootState } from '../../store/store';

import ShapeTool from './ShapeTool';
import ImageTool from './ImageTool';
import TextTool from './TextTool';

interface ToolboxProps {
	selectedObjectType: string;
	activeObjects: fabric.Object[] & fabric.Textbox[]
}

const Toolbox: React.FC<ToolboxProps> = ({ selectedObjectType, activeObjects }) => {
	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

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
		canvas.current.height =
			canvas.current.height * canvas.current.getZoom();

		let image = new Image();
		image.crossOrigin = 'anonymous';
		image.src = canvas.current.toDataURL({ withoutTransform: true });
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

	let displayTool: JSX.Element;
	switch (selectedObjectType) {
		case 'shape':
			displayTool = <ShapeTool activeObjects={activeObjects} />;
			break;
		case 'image':
			displayTool = <ImageTool />;
			break;
		case 'textbox':
			displayTool = <TextTool activeObjects={activeObjects}/>;
			break;

		default:
			break;
	}

	return (
		<Flex
			padding={10}
			bg='#fff'
			sx={{
				alignItems: 'center',
				justifyContent: 'space-around',
				height: '50px',
			}}
		>
			<CDropdown autoClose='outside'>
				<CDropdownToggle color='light'>Export</CDropdownToggle>

				<CDropdownMenu>
					<CDropdownItem
						onClick={onExport}
						style={{
							color: '#000',
						}}
					>
						Download PNG Image
					</CDropdownItem>

					<CDropdownItem
						onClick={exportCanvasAsSVG}
						style={{
							color: '#000',
						}}
					>
						Download SVG
					</CDropdownItem>

					<CDropdownItem
						onClick={exportCanvasAsJSON}
						style={{
							color: '#000',
						}}
					>
						Download JSON
					</CDropdownItem>
				</CDropdownMenu>
			</CDropdown>

			<Box padding='0 10px'>
				<Button
					variant='outlined'
					color='error'
					onClick={() => {
						canvas.current.remove(...canvas.current.getObjects());
						canvas.current.requestRenderAll();
					}}
				>
					Remove all
				</Button>
				
			</Box>

			{displayTool}
		</Flex>
	);
};

const mapStateToProps = (state: RootState) => {
	return {
		selectedObjectType: state.canvas.objectType,
		activeObjects: state.canvas.activeObjects
	};
};

export default connect(mapStateToProps)(Toolbox);
