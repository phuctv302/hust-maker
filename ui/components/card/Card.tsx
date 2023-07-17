import React from 'react';
import Link from 'next/link';

import { Flex, Box } from 'theme-ui';

import { Card, CardProps, Typography } from 'antd';

const {Meta} = Card;
const {Text} = Typography;

interface CustomCardProps extends CardProps {
	imageUrl: string,
	href?: string,
	actions?: React.ReactNode[],
	avatar?: React.ReactNode,
	title: string,
	description?: string,
}


const CustomCard:React.FC<CustomCardProps> = ({title, description, imageUrl, href='', actions, avatar}) => {
	return (
		<Card
			style={{ width: 300, overflow: 'hidden' }}
			size='small'
			cover={
				<Link href={href}>
					<Flex
						padding={10}
						backgroundColor='#f5f5f5'
						sx={{
							alignItems: 'center',
							justifyContent: 'center',
							height: 200,
						}}
					>
						<img
							style={{
								objectFit: 'contain',
								maxWidth: '100%',
								maxHeight: '100%',
							}}
							alt='example'
							src={imageUrl}
						/>
					</Flex>
				</Link>
			}
			actions={actions}
			hoverable
		>
			<Meta
				avatar={
					avatar
				}
				title={
					<Text ellipsis>
						{title}
					</Text>
				}
				description={
					<Typography.Paragraph ellipsis>
						{description || title}
					</Typography.Paragraph>
				}
			/>
		</Card>
	);
}


export default CustomCard;