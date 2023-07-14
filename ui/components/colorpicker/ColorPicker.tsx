import React, { useState, useEffect, useContext, RefObject } from 'react';
import { ColorChangeHandler, SketchPicker } from 'react-color';
import reactCSS from 'reactcss';
import { Gradient, Pattern } from 'fabric/fabric-impl';

import FabricCanvasContext from '../canvas/CanvasContext';

import { ActiveObjects } from '../canvas/CanvasSlice';

interface ColorPickerProps {
	activeObjects: ActiveObjects;
	objectKey: keyof fabric.Object;
}

let changeColor = true;
let lastColor = '';

const ColorPicker: React.FC<ColorPickerProps> = ({
	activeObjects,
	objectKey,
}) => {
	const [showPicker, setShowPicker] = useState(false);
	const [color, setColor] = useState<string | Pattern | Gradient>(
		activeObjects.objects[0][objectKey]
	);
	const [originalColor, setOriginalColor] = useState<
		string | Pattern | Gradient
	>(activeObjects.objects[0][objectKey]);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	const handleClick = () => {
		setShowPicker(!showPicker);
	};

	const handleClose = () => {
		setShowPicker(false);
	};

	const handleChange: ColorChangeHandler = (newColor) => {
		if (newColor.hex === color) {
			return;
		}

		setColor(newColor.hex);
		lastColor = newColor.hex;

		if (changeColor && activeObjects.objects) {
			changeColor = false;
			// canvas.current
			activeObjects.objects.forEach(el => {
				el.set(objectKey, newColor.hex);
			});
			canvas.current.fire('object:modified');
			canvas.current.requestRenderAll();

			setTimeout(() => {
				changeColor = true;

				activeObjects.objects.forEach(el => {
					el.set(objectKey, newColor.hex);
				});
				canvas.current.fire('object:modified');
				canvas.current.requestRenderAll();
			}, 100);
		}
	};

	const handleChangeComplete: ColorChangeHandler = (newColor, event) => {
		if (newColor.hex === originalColor) {
			return;
		}

		const originals = activeObjects.objects.map(el => {
			return {
				id: el.id,
				[objectKey]: originalColor
			}
		});

		const target = activeObjects.objects.map(el => {
			return {
				id: el.id,
				[objectKey]: newColor
			}
		});

		canvas.current.fire('history:updated', {
			originals,
			target,
		});

		setOriginalColor(newColor.hex);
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
					<SketchPicker
						color={color}
						onChange={handleChange}
						onChangeComplete={handleChangeComplete}
					/>
				</div>
			)}
		</div>
	);
};

export default ColorPicker;
