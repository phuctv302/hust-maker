import React, { useContext, useState, useEffect, RefObject } from 'react';

import { Flex, Box } from 'theme-ui';
import FabricCanvasContext from '../canvas/CanvasContext';

import ColorPicker from '../colorpicker/ColorPicker';
import { Gradient, Pattern } from 'fabric/fabric-impl';

interface ShapeToolProps {

}

const ShapeTool:React.FC<ShapeToolProps> = ({}) => {
	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	const [activeObjects, setActiveObjects] = useState<fabric.Object[]>(canvas.current.getActiveObjects());

	useEffect(() => {
		if (!canvas.current){
			return;
		}

		function onSelectObjectHandler(opt: fabric.IEvent){
			setActiveObjects(opt.selected);
		}

		function onDeselectObjectHandler(opt: fabric.IEvent){
			setActiveObjects(null);
		}
		
		canvas.current.on('selection:created', onSelectObjectHandler);
		canvas.current.on('selection:updated', onSelectObjectHandler);
		canvas.current.on('selection:cleared', onDeselectObjectHandler);

		return () => {
			canvas.current.off('selection:created', onSelectObjectHandler);
			canvas.current.off('selection:updated', onSelectObjectHandler);
			canvas.current.off('selection:cleared', onDeselectObjectHandler);
		}
	}, [canvas.current]);

	return (
		<Flex sx={{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly' }}>
			<Box>
				<ColorPicker activeObjects={activeObjects} />
			</Box>
			<Box bg='blue'>shape tool 2</Box>
			<Box bg='green'>shape tool 3</Box>
		</Flex>
	)
}


export default ShapeTool;