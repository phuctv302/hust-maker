import React, { RefObject, useContext, useEffect, useState } from 'react';
import { fabric } from 'fabric';

import { Button } from '@mui/material';
import { Box, Flex, Grid } from 'theme-ui';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';
import { getTemplates } from 'services/dbhandler';
import FabricCanvasContext from '@components/canvas/CanvasContext';

interface TemplatePanelContentProps {
	setIsSidebarOpen: (value: boolean) => void;
}

const TemplatePanelContent: React.FC<TemplatePanelContentProps> = ({ setIsSidebarOpen }) => {
	const [templates, setTemplates] = useState([]);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	useEffect(() => {
		const fetchData = async () => {
			const templates = await getTemplates();
			setTemplates(templates);
		};

		fetchData();
	}, []);

	const addTemplateToCanvas = (template: any) => {
		fabric.util.enlivenObjects(
			template.objects,
			(enlivenedObjects: fabric.Object[]) => {
				enlivenedObjects.forEach((object) => {
					canvas.current.add(object);
				});
			},
			'fabric'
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
				<div>Templates</div>
				<Button sx={{ color: '#666' }} onClick={() => setIsSidebarOpen(false)}>
					<KeyboardDoubleArrowLeftIcon />
				</Button>
			</Flex>

			<Grid gap={2} columns={[2]}>
				{templates ? (
					templates.map((el, i) => {
						const thumbnailUrl = `http://127.0.0.1:4354/images/templates/${el.thumbnail}`;
						return (
							<Flex
								key={i}
								onClick={() => addTemplateToCanvas(el)}
								sx={{
									alignItems: 'center',
									cursor: 'pointer',
									borderRadius: '10px',
									border: '1px solid #f5f5f5',
									overflow: 'hidden',
									transition: 'all 0.3s ease',
									'&:hover': {
										filter: 'brightness(0.6)',
										backgroundColor: '#dddddd50',
									},
								}}
							>
								<img
									src={thumbnailUrl}
									alt='Preview for template'
									style={{
										width: '-webkit-fill-available',
									}}
								/>
							</Flex>
						);
					})
				) : (
					<></>
				)}
			</Grid>
		</Box>
	);
};

export default TemplatePanelContent;
