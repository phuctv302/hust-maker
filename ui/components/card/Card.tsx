import React, {MutableRefObject, forwardRef} from 'react';
import Link from 'next/link';

import { Flex, Box } from 'theme-ui';

import { Card, CardProps, Typography } from 'antd';
import type { CardInterface } from 'antd/es/card';

const { Meta } = Card;
const { Text } = Typography;

export interface CustomCardProps extends CardProps {
	imageUrl: string;
	href?: string;
	actions?: React.ReactNode[];
	avatar?: React.ReactNode;
	title: string;
	description?: string;
	tiny?: boolean;
}

const CustomCard: React.FC<CustomCardProps> = forwardRef<HTMLDivElement, CustomCardProps>(({
	title,
	description,
	imageUrl,
	href = '',
	actions,
	avatar,
	tiny = false,
	...other
}, ref) => {
	return (
		<Card
			ref={ref}
			style={{ width: `${tiny ? '200px' : '100%'}`, overflow: 'hidden' }}
			size='small'
			cover={
				<Link href={href} target='_blank'>
					<Flex
						padding={10}
						backgroundColor='#f5f5f5'
						sx={{
							alignItems: 'center',
							justifyContent: 'center',
							height: `${tiny ? '150px' : '200px'}`,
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
			{...other}
		>
			<Meta
				avatar={avatar}
				title={<Text ellipsis>{title}</Text>}
				description={<Typography.Paragraph ellipsis>{description || title}</Typography.Paragraph>}
			/>
		</Card>
	);
});

export default CustomCard;
