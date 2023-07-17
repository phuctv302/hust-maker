import React from 'react';
import { Box, Flex } from 'theme-ui';
import { Typography } from 'antd';

import EmptyIcon from './EmptyIcon';

const {Title} = Typography;

interface AppEmptyProps {
	title: string,
	icon?: React.ReactNode
}


const AppEmpty:React.FC<AppEmptyProps> = ({title, icon=<EmptyIcon />}) => {

	return (
		<Flex sx={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
			<Box>
				{icon}
			</Box>
			
			<Box>
				<Title>{title}</Title>
			</Box>

		</Flex>
	)
}


export default AppEmpty;