import React, { useEffect, useRef, useState } from 'react';

import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Typography } from 'antd';

import IconButton from '@mui/material/IconButton';
import GeneralLayout from '../../layouts/general/GeneralLayout';
import Banner from '../../components/banner/Banner';
import { Flex, Box } from 'theme-ui';
import { Button } from '@mui/material';
import Slider from 'react-slick';
import CustomCard from '../../components/card/Card';
import Carousel from '../../components/carousel/Carousel';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useCookies } from 'react-cookie';
import AppEmpty from '../../components/empty/AppEmpty';

const { Text } = Typography;

interface indexProps {}


const Test: React.FC<indexProps> = ({}) => {
	return (
		<GeneralLayout>
			<Banner />

			<Section
				title='Popular products'
				action={
					<Button
						variant='text'
						endIcon={<ArrowForwardIcon />}
						sx={{ textTransform: 'capitalize' }}
					>
						View all
					</Button>
				}
				api='http://127.0.0.1:4354/api/v1/products'
				imagePath='/images/products'
			/>

			<Section
				title='Recent Designs'
				action={
					<Button
						variant='text'
						endIcon={<ArrowForwardIcon />}
						sx={{ textTransform: 'capitalize' }}
					>
						View all
					</Button>
				}
				api='http://127.0.0.1:4354/api/v1/designs'
				imagePath='/images/designs'
			/>
		</GeneralLayout>
	);
};

interface SectionProps {
	title: string;
	action?: React.ReactNode;
	api: string;
	imagePath: string
}
function Section({ title, action, api, imagePath }: SectionProps) {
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
				slidesToShow={5}
				infinite={true}
				speed={500}
			>
				{data.map((el: any, index: number) => {
					return (
						<CustomCard
							key={index}
							title={el.name + index}
							imageUrl={`http://127.0.0.1:4354${imagePath}/${el.url || el.thumbnail || el.image}`}
							size='tiny'
						/>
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
}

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

export default Test;
