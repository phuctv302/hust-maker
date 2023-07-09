import React, { useState, useEffect, RefObject, useContext } from 'react';

import { Flex, Box } from 'theme-ui';
import ColorPicker from '../colorpicker/ColorPicker';
import TextStyle from '../textstyle/TextStyle';
import TextAlign from '../textstyle/TextAlign';
import TextSpacing from '../textstyle/TextSpacing';
import TextFont from '../textstyle/TextFont';
import TextSize from '../textstyle/TextSize';


interface TextToolProps {
	activeObjects: fabric.Object[] & fabric.Textbox[]
}

const TextTool: React.FC<TextToolProps> = ({ activeObjects }) => {


	const logText = () => {
		console.log(activeObjects[0]);
	}
	
	return (
		<Flex
			sx={{
				flex: 1,
				alignItems: 'center',
				justifyContent: 'space-evenly',
			}}
		>

			<Box>
				<TextFont activeObjects={activeObjects} />
			</Box>

			<Box>
				<TextSize activeObjects={activeObjects} />
			</Box>

			<Box>
				<ColorPicker activeObjects={activeObjects} objectKey='fill' />
			</Box>

			<Box>
				<TextStyle activeObjects={activeObjects} />
			</Box>

			<Box>
				<TextAlign activeObjects={activeObjects} />
			</Box>

			<Box>
				<TextSpacing activeObjects={activeObjects} />
			</Box>
		</Flex>
	);
};

export default TextTool;
