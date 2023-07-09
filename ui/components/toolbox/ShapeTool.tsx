import React, { useContext, useState, useEffect, RefObject } from 'react';

import { Flex, Box } from 'theme-ui';
import FabricCanvasContext from '../canvas/CanvasContext';

import ColorPicker from '../colorpicker/ColorPicker';
import { Gradient, Pattern } from 'fabric/fabric-impl';
import BorderPicker from '../borderstyle/BorderPicker';

interface ShapeToolProps {
	activeObjects: fabric.Object[]
}

const ShapeTool:React.FC<ShapeToolProps> = ({activeObjects}) => {
	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	return (
		<Flex sx={{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly' }}>
			<Box>
				<ColorPicker activeObjects={activeObjects} objectKey='fill'/>
			</Box>

			<Box>
				<BorderPicker activeObjects={activeObjects} />
			</Box>
		</Flex>
	)
}


export default ShapeTool;