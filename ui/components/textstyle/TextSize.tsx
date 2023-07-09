import React, {useState, useEffect, RefObject, useContext} from 'react';

import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';

import FabricCanvasContext from '../canvas/CanvasContext';

interface TextSizeProps {
	activeObjects: fabric.Textbox[]
}


const TextSize:React.FC<TextSizeProps> = ({activeObjects}) => {
	const [fontSize, setFontSize] = useState<number>(activeObjects[0].fontSize);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	// handler function for FONT SIZE
	const handleDecrement = () => {
		if (fontSize === 1){
			return;
		}

		setFontSize(fontSize => fontSize - 1);

		activeObjects[0].set({
			fontSize: fontSize + 1
		});

		canvas.current.fire('object:modified');
		canvas.current.requestRenderAll();
	}

	const handleIncrement = () => {
		if (fontSize >= 40){
			return;
		}

		setFontSize(fontSize => fontSize + 1);

		activeObjects[0].set({
			fontSize: fontSize + 1
		});

		canvas.current.fire('object:modified');
		canvas.current.requestRenderAll();
	}


	// init displaying font size
	useEffect(() => {
		if (!activeObjects || fontSize === activeObjects[0].fontSize){
			return;
		}

		setFontSize(activeObjects[0].fontSize);
	}, [activeObjects]);

	return (
		<ButtonGroup size='small'>
					<Button disabled={fontSize === 1} onClick={handleDecrement}>-</Button>
					<Button disabled sx={{color: '#000 !important'}}>{fontSize}</Button>
					<Button disabled={fontSize >= 40} onClick={handleIncrement}>+</Button>
				</ButtonGroup>
	)
}


export default TextSize;