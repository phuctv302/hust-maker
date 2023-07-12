import React, { useState, RefObject, useContext, useEffect } from 'react';

import {
	AlignCenterIcon,
	AlignLeftIcon,
	AlignJustifyIcon,
	AlignRightIcon,
} from './TextIcon';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import FabricCanvasContext from '../canvas/CanvasContext';

interface TextStyleProps {
	activeObjects: fabric.Textbox[];
}

const TextStyle: React.FC<TextStyleProps> = ({ activeObjects }) => {
	const [textAlign, setTextAlign] = useState(activeObjects[0].textAlign);

	useEffect(() => {
		if (!activeObjects && textAlign === activeObjects[0].textAlign) {
			return;
		}

		setTextAlign(activeObjects[0].fontFamily);
	}, [activeObjects]);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	const handleTextAlign = (event: React.MouseEvent, newAlign: string) => {
		if (!newAlign) {
			return;
		}

		const originals = activeObjects.map((el) => {
			return {
				id: el.id,
				textAlign: textAlign,
			};
		});

		setTextAlign(newAlign);

		activeObjects[0].set({
			textAlign: newAlign,
		});

		canvas.current.fire('object:modified', { transform: { originals } });
		canvas.current.requestRenderAll();
	};

	// init option display
	useEffect(() => {
		if (!activeObjects) {
			return;
		}

		setTextAlign(activeObjects[0].textAlign);
	}, [activeObjects]);

	return (
		<ToggleButtonGroup
			size='small'
			value={textAlign}
			onChange={handleTextAlign}
			aria-label='align text'
			exclusive
		>
			<ToggleButton value='left' aria-label='align left'>
				<AlignLeftIcon />
			</ToggleButton>
			<ToggleButton value='center' aria-label='align center'>
				<AlignCenterIcon />
			</ToggleButton>
			<ToggleButton value='right' aria-label='align right'>
				<AlignRightIcon />
			</ToggleButton>
			<ToggleButton value='justify' aria-label='align justify'>
				<AlignJustifyIcon />
			</ToggleButton>
		</ToggleButtonGroup>
	);
};

export default TextStyle;
