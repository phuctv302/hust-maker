import React, { useState, useEffect } from 'react';
import CustomCard from '../card/Card';
import Carousel from '../carousel/Carousel';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import AppEmpty from '../empty/AppEmpty';
import { Flex, Box } from 'theme-ui';
import { Typography } from 'antd';

const { Text } = Typography;

interface PageSectionProps {
	title: string;
	action?: React.ReactNode;
	api: string;
	imagePath: string;
}

const PageSection: React.FC<PageSectionProps> = ({
	title,
	action,
	api,
	imagePath,
}) => {
	const [data, setData] = useState<Array<any> | null>(null);
	const [loading, setIsLoading] = useState<boolean>(false);

	const [cookies] = useCookies(['jwt']);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);
			const data = await getData(api, cookies);
			setData(data);

			setIsLoading(false);
		};

		fetchData();
	}, []);

	let ListData: React.ReactNode;
	if (!data || data.length === 0) {
		ListData = <AppEmpty title='No data to display' />;
	} else {
		console.log(data);
		ListData = (
			<Carousel
				slidesToScroll={5}
				slidesToShow={Math.min(data.length, 5)}
				speed={500}
				infinite={false}
				disabled={data.length <= 5}
			>
				{data.map((el: any, index: number) => {
					return (
						<Box padding='5px 10px'>
							<CustomCard
								style={{padding: '5px 10px'}}
								key={index}
								title={el.name + index}
								imageUrl={`http://127.0.0.1:4354${imagePath}/${
									el.url || el.thumbnail || el.image
								}`}
								tiny
							/>
						</Box>
					);
				})}
			</Carousel>
		);
	}

	return (
		<div style={{ padding: '30px 0 0 0' }}>
			<div>
				<Flex
					paddingBottom={10}
					sx={{
						alignItems: 'center',
						justifyContent: 'space-between',
					}}
				>
					<Box>
						<Text style={{ fontSize: '26px' }} strong>
							{title}
						</Text>
					</Box>

					<Box>{action}</Box>
				</Flex>
			</div>

			{loading ? <div>Loading data</div> : ListData}
		</div>
	);
};

async function getData(
	api: string,
	cookies: { jwt?: any }
): Promise<Array<any> | null> {
	try {
		const res = await axios.get(api, {
			headers: {
				Authorization: `Bearer ${cookies.jwt}`,
			},
		});

		if (res.data.status === 'success') {
			return res.data.data;
		}

		return null;
	} catch (err) {
		console.log(err);
		toast.error(err.response.data.message);
	}
}

export default PageSection;
