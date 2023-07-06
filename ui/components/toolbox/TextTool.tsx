import React from 'react';

import {Flex, Box} from 'theme-ui';

interface TextToolProps {

}


const TextTool:React.FC<TextToolProps> = ({}) => {
	return (
		<Flex sx={{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly' }}>
			<Box bg='red'>text tool 1</Box>
			<Box bg='blue'>text tool 2</Box>
			<Box bg='green'>text tool 3</Box>
		</Flex>
	)
}


export default TextTool;