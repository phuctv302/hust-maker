import React from 'react';

import {Flex, Box} from 'theme-ui';

interface ImageToolProps {

}


const ImageTool:React.FC<ImageToolProps> = ({}) => {
	return (
		<Flex sx={{ flex: 1, alignItems: 'center', justifyContent: 'space-evenly' }}>
			{/* <Box bg='red'>Image tool 1</Box>
			<Box bg='blue'>Image tool 2</Box>
			<Box bg='green'>Image tool 3</Box> */}
		</Flex>
	)
}


export default ImageTool;