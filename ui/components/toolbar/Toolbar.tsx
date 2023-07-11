import React from 'react';
import { Flex } from 'theme-ui';
import UndoRedo from './UndoRedo';

interface ToolbarProps {}

const Toolbar: React.FC<ToolbarProps> = ({}) => {
	return (
		<Flex>
			<UndoRedo />
		</Flex>
	);
};

export default Toolbar;
