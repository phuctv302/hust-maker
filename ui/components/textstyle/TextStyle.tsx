import React, { useState, useEffect, RefObject, useContext } from 'react';

import { BoldIcon, ItalicIcon, UnderscoreIcon } from './TextIcon';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import FabricCanvasContext from '../canvas/CanvasContext';

interface TextStyleProps {
	activeObjects: fabric.Textbox[];
}

const TextStyle: React.FC<TextStyleProps> = ({ activeObjects }) => {
	const [textStyles, setTextStyles] = useState([]);

	// init displaying text styles
	useEffect(() => {
		if (!activeObjects) {
			return;
		}
		const styles = getTextStyles(activeObjects);
		if (compareArrays(styles, textStyles)) {
			return;
		}

		setTextStyles(styles);
	}, [activeObjects]);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	const handleTextStyle = (
		event: React.MouseEvent,
		newStyles: Array<string>
	) => {
		const originals = activeObjects.map((el) => {
			return {
				id: el.id,
				fontWeight: el.fontWeight,
				fontStyle: el.fontStyle,
				underline: el.underline,
			};
		});

		setTextStyles(newStyles);

		if (newStyles.includes('bold')) {
			activeObjects[0].set({
				fontWeight: 'bold',
			});
		} else {
			activeObjects[0].set({
				fontWeight: 'normal',
			});
		}

		if (newStyles.includes('italic')) {
			activeObjects[0].set({
				fontStyle: 'italic',
			});
		} else {
			activeObjects[0].set({
				fontStyle: 'normal',
			});
		}

		if (newStyles.includes('underline')) {
			activeObjects[0].set({
				underline: true,
			});
		} else {
			activeObjects[0].set({
				underline: false,
			});
		}

		canvas.current.fire('object:modified', { transform: { originals } });
		canvas.current.requestRenderAll();
	};

	return (
		<ToggleButtonGroup
			size='small'
			value={textStyles}
			onChange={handleTextStyle}
			aria-label='border type'
		>
			<ToggleButton value='bold' aria-label='bold text'>
				<BoldIcon />
			</ToggleButton>
			<ToggleButton value='italic' aria-label='italic text'>
				<ItalicIcon />
			</ToggleButton>
			<ToggleButton value='underline' aria-label='underline text'>
				<UnderscoreIcon />
			</ToggleButton>
		</ToggleButtonGroup>
	);
};

function getTextStyles(activeObjects: fabric.Textbox[]): Array<string> {
	const styles = [];

	if (activeObjects[0].underline) {
		styles.push('underline');
	}
	if (activeObjects[0].fontStyle === 'italic') {
		styles.push('italic');
	}
	if (activeObjects[0].fontWeight === 'bold') {
		styles.push('bold');
	}

	return styles;
}

function compareArrays(array1: string[], array2: string[]): boolean {
	// Sort the arrays
	const sortedArray1 = array1.slice().sort();
	const sortedArray2 = array2.slice().sort();

	// Compare the sorted arrays
	return JSON.stringify(sortedArray1) === JSON.stringify(sortedArray2);
}

export default TextStyle;
