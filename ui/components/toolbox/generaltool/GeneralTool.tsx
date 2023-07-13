import React from 'react';

import { Flex, Box } from 'theme-ui';
import PositionTool from './PositionTool';
import LayerTool from './LayerTool';
import TransparencyTool from './TransparencyTool';

interface GeneralToolProps {
	activeObjects: fabric.Object[]
}

const GeneralTool: React.FC<GeneralToolProps> = ({activeObjects}) => {
	return (
		<Flex
			sx={{
				flex: 1,
				alignItems: 'center',
				justifyContent: 'space-evenly',
			}}
		>
			<Box>
				<PositionTool activeObjects={activeObjects} />
			</Box>

			<Box>
				<LayerTool />
			</Box>

			<Box>
				<TransparencyTool />
			</Box>
		</Flex>
	);
};

export default GeneralTool;
