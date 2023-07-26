import React, { RefObject, useContext, useEffect, useState } from 'react';
import { fabric } from 'fabric';

import { Button } from '@mui/material';
import { Box, Flex, Grid } from 'theme-ui';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';

import FabricCanvasContext from '@components/canvas/CanvasContext';
import Upload from '@components/Upload/Upload';
import { getMyImageAssets } from 'services/dbhandler';

interface ImagePanelContentProps {
	setIsSidebarOpen: (value: boolean) => void;
}

const ImagePanelContent: React.FC<ImagePanelContentProps> = ({ setIsSidebarOpen }) => {
	const [imageAssets, setImageAssets] = useState([]);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	useEffect(() => {
		const fetchData = async () => {
			const imageAssets = await getMyImageAssets();
			setImageAssets(imageAssets);
		};

		fetchData();
	}, []);

	const addImageToCanvas = (url: string) => {
		fabric.Image.fromURL(
			url,
			function (img) {
				img.set({
					left: canvas.current.width / 2,
					top: canvas.current.height / 2,
					originX: 'center',
					originY: 'center',
					superType: 'image',
				});
				img.scaleToWidth(200);
				canvas.current.add(img);
			},
			{ crossOrigin: 'anonymous' }
		);
	};
	return (
		<Box
			sx={{
				padding: '0 10px',
				color: '#000',
				fontFamily: 'Arial',
			}}
		>
			<Flex
				sx={{
					fontWeight: 600,
					fontSize: '0.84rem',
					padding: '0.8rem 0',
					color: '#666',
					alignItems: 'center',
					justifyContent: 'space-between',
				}}
			>
				<div>Images</div>
				<Button sx={{ color: '#666' }} onClick={() => setIsSidebarOpen(false)}>
					<KeyboardDoubleArrowLeftIcon />
				</Button>
			</Flex>

			<Grid gap={2} columns={[2]}>
				{imageAssets.map((el, i) => {
					const imageUrl = `http://127.0.0.1:4354/images/image.assets/${el.image}`;
					return (
						<Flex
							key={i}
							onClick={() => addImageToCanvas(imageUrl)}
							sx={{
								alignItems: 'center',
								cursor: 'pointer',
								borderRadius: '10px',
								overflow: 'hidden',
								transition: 'all 0.3s ease',
								'&:hover': {
									filter: 'brightness(0.6)',
									backgroundColor: '#dddddd50',
								},
							}}
						>
							<img
								src={imageUrl}
								alt='Preview for images'
								style={{
									width: '-webkit-fill-available',
								}}
							/>
						</Flex>
					);
				})}
				<Flex sx={{ alignItems: 'center', cursor: 'pointer' }}>
					<Upload images={imageAssets} setImages={setImageAssets} />
				</Flex>
			</Grid>
		</Box>
	);
};

export default ImagePanelContent;
