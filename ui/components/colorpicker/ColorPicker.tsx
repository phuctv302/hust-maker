import React, { useState, useEffect, useContext, RefObject } from 'react';
import { ColorChangeHandler, SketchPicker } from 'react-color';
import reactCSS from 'reactcss';
import { Gradient, Pattern } from 'fabric/fabric-impl';

import FabricCanvasContext from '../canvas/CanvasContext';

interface ColorPickerProps {
	activeObjects: fabric.Object[],
	objectKey: keyof fabric.Object
}

let changeColor = true;
let lastColor = '';

const ColorPicker: React.FC<ColorPickerProps> = ({activeObjects, objectKey}) => {
	const [showPicker, setShowPicker] = useState(false);
	const [color, setColor] = useState<string | Pattern | Gradient>('#fff');
	console.log(color);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	useEffect(() => {
		if (!activeObjects){
			return;
		}

		setColor(activeObjects[0][objectKey]);
	}, [activeObjects]);
	

	const handleClick = () => {
		setShowPicker(!showPicker);
	};

	const handleClose = () => {
		setShowPicker(false);
	};

	const handleChange: ColorChangeHandler = (newColor) => {
		
		setColor(newColor.hex);
		lastColor = newColor.hex;
		
		if (changeColor && activeObjects){
			changeColor = false;
			activeObjects[0].set(objectKey, newColor.hex);
			canvas.current.fire('object:modified');
			canvas.current.requestRenderAll();

			setTimeout(() => {
				changeColor = true;

				activeObjects[0].set(objectKey, newColor.hex);
				canvas.current.fire('object:modified');
				canvas.current.requestRenderAll();
			}, 100);
		}
	};

	const styles = reactCSS({
		default: {
			color: {
				width: '40px',
				height: '15px',
				borderRadius: '3px',
				background: color,
			},
			popover: {
				position: 'absolute',
				zIndex: '3',
			},
			cover: {
				position: 'fixed',
				top: '0px',
				right: '0px',
				bottom: '0px',
				left: '0px',
			},
			swatch: {
				padding: '6px',
				background: '#ffffff',
				borderRadius: '2px',
				cursor: 'pointer',
				display: 'inline-block',
				boxShadow: '0 0 0 1px rgba(0,0,0,.2)',
			},
		},
	});

	return (
		<div>
			<div style={styles.swatch} onClick={handleClick}>
				<div style={styles.color} />
			</div>
			{showPicker && (
				<div style={styles.popover}>
					<div style={styles.cover} onClick={handleClose} />
					<SketchPicker color={color} onChange={handleChange} />
				</div>
			)}
		</div>
	);
};

export default ColorPicker;
