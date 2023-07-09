import React, { useState, useEffect, useContext, RefObject } from 'react';

import {
	CDropdown,
	CDropdownToggle,
	CDropdownMenu,
	CDropdownItem,
} from '@coreui/react';
import { Box, Flex } from 'theme-ui';
import FormatLineSpacingIcon from '@mui/icons-material/FormatLineSpacing';
import { TextField, Slider } from '@mui/material';
import CustomSlider from '../slider/CustomSlider';

import FabricCanvasContext from '../canvas/CanvasContext';

interface TextSpacingProps {
	activeObjects: fabric.Textbox[];
}

const TextSpacing: React.FC<TextSpacingProps> = ({ activeObjects }) => {
	const [letterSpacing, setLetterSpacing] = useState(activeObjects[0].charSpacing);
	const [lineSpacing, setLineSpacing] = useState(activeObjects[0].lineHeight);

	
	useEffect(() => {
		if (!activeObjects){
			return;
		}

		if (letterSpacing !== activeObjects[0].charSpacing){
			setLetterSpacing(activeObjects[0].charSpacing)
		}

		if (lineSpacing !== activeObjects[0].lineHeight){
			setLineSpacing(activeObjects[0].lineHeight)
		}

	}, activeObjects);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	// handler functions
	const handleLetterSpacing = (newValue: number) => {
		if (!activeObjects || !canvas.current){
			return;
		}

		if (newValue === activeObjects[0].charSpacing){
			return;
		}

		activeObjects[0].set({ charSpacing: newValue });

		canvas.current.fire('object:modified');
		canvas.current.requestRenderAll();
	};

	const handleLineSpacing = (newValue: number) => {
		if (!activeObjects || !canvas.current){
			return;
		}

		if (newValue === activeObjects[0].lineHeight){
			return;
		}

		activeObjects[0].set({ lineHeight: newValue });

		canvas.current.fire('object:modified');
		canvas.current.requestRenderAll();
	};

	return (
		<CDropdown autoClose='outside'>
			<CDropdownToggle color='light'>
				<FormatLineSpacingIcon />
			</CDropdownToggle>

			<CDropdownMenu style={{ width: '300px' }}>
				<CDropdownItem
					style={{
						backgroundColor: 'transparent',
						color: '#000',
						cursor: 'unset',
					}}
				>
					<CustomSlider
						title='Letter spacing'
						inputField
						value={letterSpacing}
						setValue={setLetterSpacing}
						handleOnChange={handleLetterSpacing}
						step={1}
						min={-200}
						max={800}
					/>
				</CDropdownItem>

				<CDropdownItem
					style={{
						backgroundColor: 'transparent',
						color: '#000',
						cursor: 'unset',
					}}
				>
					<CustomSlider
						title='Line spacing'
						inputField
						value={lineSpacing}
						setValue={setLineSpacing}
						handleOnChange={handleLineSpacing}
						step={0.1}
						min={0.5}
						max={2.5}
					/>
				</CDropdownItem>
			</CDropdownMenu>
		</CDropdown>
	);
};

export default TextSpacing;
