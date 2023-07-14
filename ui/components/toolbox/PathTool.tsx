import React from 'react';

import {Flex, Box} from 'theme-ui';
import ColorPicker from '../colorpicker/ColorPicker';

import { ActiveObjects } from '../canvas/CanvasSlice';

interface PathToolProps {
	activeObjects: ActiveObjects
}


const PathTool:React.FC<PathToolProps> = ({activeObjects}) => {
	return (
		<Flex>
			<Box>
				<ColorPicker activeObjects={activeObjects} objectKey='stroke' />
			</Box>
		</Flex>
	)
}


export default PathTool;