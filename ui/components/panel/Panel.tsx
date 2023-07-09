import React, { useContext, useEffect, useState } from 'react';
import { fabric } from 'fabric';
import { FabricJSEditor } from 'fabricjs-react';
import { v4 as uuid } from 'uuid';
import axios, { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { useCookies } from 'react-cookie';

import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { Button } from '@mui/material';
import Typography from '@mui/material/Typography';
import { Box, Flex, Grid } from 'theme-ui';
import ViewListIcon from '@mui/icons-material/ViewList';
import InterestsIcon from '@mui/icons-material/Interests';
import ImageIcon from '@mui/icons-material/Image';
import FormatColorTextIcon from '@mui/icons-material/FormatColorText';
import DrawIcon from '@mui/icons-material/Draw';
import KeyboardDoubleArrowLeftIcon from '@mui/icons-material/KeyboardDoubleArrowLeft';

import Upload from '../../components/Upload/Upload';
import FabricCanvasContext from '../canvas/CanvasContext';

import styles from './Panel.module.css';


interface PanelSidebarProps {
	children: React.ReactNode;
	value: number;
	index: number;
	[key: string]: any;
}

interface CanvasRefProps {
	current: fabric.Canvas;
}

/**
 * @des display elements to choice (depend on which panel item)
 *
 * @param props
 */
function PanelSidebar(props: PanelSidebarProps) {
	const { children, value, index, ...other } = props;

	return (
		<div
			className={styles['panel-sidebar']}
			role='tabpanel'
			hidden={value !== index}
			id={`vertical-tabpanel-${index}`}
			{...other}
			style={{ minWidth: '250px' }}
		>
			{value === index && <div>{children}</div>}
		</div>
	);
}

function a11yProps(index: number): { id: string; 'aria-controls': string } {
	return {
		id: `vertical-tab-${index}`,
		'aria-controls': `vertical-tabpanel-${index}`,
	};
}

interface CanvasRefProps {
	current: fabric.Canvas;
}

const Panel: React.FC = () => {
	const canvas: CanvasRefProps = useContext(FabricCanvasContext);

	const [value, setValue] = React.useState(0);
	const [isSidebarOpen, closeSidebar] = React.useState(true);
	const [cookies] = useCookies(['jwt']);

	const handleChange = (event: React.SyntheticEvent, newValue: any) => {
		setValue(newValue);
	};

	// NOTE: ** preview of select item **

	// 1. text
	const addHeading = () => {
		const headingText = new fabric.Textbox('Add a heading text', {
			left: canvas.current.width / 2,
			top: canvas.current.height / 2,
			originX: 'center',
			originY: 'center',
			fontSize: 24,
			fontFamily: 'Arial',
			fill: 'black',
			fontWeight: 700,
			textAlign: 'center',
			width: 300,
			lineHeight: 1.16,
			superType: 'textbox'
		});

		console.log('Adding heading text: ', headingText);
		canvas.current.add(headingText);
	};
	const addSubHeading = () => {
		const subHeadingText = new fabric.Textbox('Add a sub heading text', {
			left: canvas.current.width / 2,
			top: canvas.current.height / 2,
			originX: 'center',
			originY: 'center',
			fontSize: 18,
			fontFamily: 'Arial',
			fill: 'black',
			fontWeight: 500,
			textAlign: 'center',
			width: 300,
			lineHeight: 1.16,
			superType: 'textbox'
		});

		console.log('Adding sub heading text: ', subHeadingText);
		canvas.current.add(subHeadingText);
	};
	const addBodyText = () => {
		const bodyText = new fabric.Textbox('Add a little bit of body text', {
			left: canvas.current.width / 2,
			top: canvas.current.height / 2,
			originX: 'center',
			originY: 'center',
			fontSize: 14,
			fontFamily: 'Arial',
			fill: 'black',
			fontWeight: 300,
			textAlign: 'center',
			width: 300,
			lineHeight: 1.16,
			superType: 'textbox'
		});

		console.log('Adding body text: ', bodyText);
		canvas.current.add(bodyText);
	};

	// 2. shapes (rectangle, line, circle, triangle)
	const shapes = [
		{
			type: 'rectangle',
			previewImage: '/images/elements/shapes/rectangle.png',
		},
		{
			type: 'circle',
			previewImage: '/images/elements/shapes/circle.png',
		},
		{
			type: 'line',
			previewImage: '/images/elements/shapes/line.svg',
		},
		{
			type: 'triangle',
			previewImage: '/images/elements/shapes/triangle.png',
		},
	];

	const onAddShape = (type: string) => {
		const options = {
			width: 100,
			height: 100,
			fill: '#878787',
			left: canvas.current.width / 2,
			top: canvas.current.height / 2,
			originX: 'top',
			originY: 'left',
			stroke: '',
			superType: 'shape'
		};
		let shape: fabric.Object = null;
		switch (type) {
			case 'rectangle':
				shape = new fabric.Rect(options);
				break;
			case 'circle':
				shape = new fabric.Circle({ radius: 50, ...options });
				break;
			case 'triangle':
				shape = new fabric.Triangle(options);
				break;
			case 'line':
				const lineLength = 100;
				const lineStartX = canvas.current.width / 2 - lineLength / 2;
				const lineStartY = canvas.current.height / 2;
				const lineEndX = canvas.current.width / 2 + lineLength / 2;
				const lineEndY = canvas.current.height / 2;
				shape = new fabric.Line(
					[lineStartX, lineStartY, lineEndX, lineEndY],
					{
						stroke: '#878787',
						strokeWidth: 4,
					}
				);
				break;
			default:
				break;
		}

		if (shape) {
			canvas.current.add(shape);
		}

		canvas.current.requestRenderAll();
	};

	// 3. images
	// TODO: actually fetch images from db: /api/v1/imageassets
	const [images, setImages] = useState<Array<string>>([]);
	useEffect(() => {
		const url = 'http://127.0.0.1:4354/api/v1/imageassets/';
		const fetchData = async () => {
			try {
				const res = await axios.get(url, {
					headers: {
						Authorization: `Bearer ${cookies.jwt}`,
					},
				});

				const imageUrls = res.data.data.map((el) => el.url);
				setImages(imageUrls);
			} catch (err) {
				toast.error(err.response.data.message);
			}
		};

		fetchData();
	}, []);

	const onAddImage = (url: string) => {
		fabric.Image.fromURL(
			url,
			function (img) {
				img.set({
					left: canvas.current.width / 2,
					top: canvas.current.height / 2,
					originX: 'center',
					originY: 'center',
					superType: 'image'
				});
				img.scaleToWidth(200);
				canvas.current.add(img);
			},
			{ crossOrigin: 'anonymous' }
		);
	};

	// 4. Draw
	const onToggleDraw = () => {
		fabric.PencilBrush.prototype.originX = 'center';
		fabric.PencilBrush.prototype.originY = 'center';
		const pencilBrush = new fabric.PencilBrush(canvas.current);
		
		canvas.current.isDrawingMode = canvas.current.isDrawingMode ? false : pencilBrush;
	};
	const onToggleBrush = () => {
		canvas.current.freeDrawingBrush.width === 12
			? (canvas.current.freeDrawingBrush.width = 1)
			: (canvas.current.freeDrawingBrush.width = 12);
	};

	// 5. templates
	const [templates, setTemplates] = useState([]);
	useEffect(() => {
		const fetchData = async () => {
			const url = `http://127.0.0.1:4354/api/v1/templates`;
			try {
				const res = await axios.get(url, {
					headers: {
						Authorization: `Bearer ${cookies.jwt}`,
					},
				});

				if (res.data.status === 'success') {
					setTemplates(res.data.data);
				}
			} catch (err) {
				toast.error(err.response.data.message);
			}
		};

		fetchData();
	}, []);

	function onAddTemplate(metadata: Array<fabric.Object>) {
		fabric.util.enlivenObjects(
			metadata,
			(enlivenedObjects: fabric.Object[]) => {
				enlivenedObjects.forEach((object) => {
					canvas.current.add(object);
				});
			},
			'fabric'
		);
	}

	return (
		<Box
			sx={{
				flexGrow: 1,
				bgcolor: 'background.paper',
				display: 'flex',
				height: 'inherit',
			}}
		>
			<Tabs
				orientation='vertical'
				variant='scrollable'
				value={value}
				onChange={handleChange}
				aria-label='Vertical tabs example'
				sx={{
					borderRight: 1,
					borderColor: 'divider',
					width: '-webkit-fill-available',
					overflow: 'auto',
				}}
			>
				<Tab
					label='Templates'
					{...a11yProps(0)}
					icon={<ViewListIcon />}
				/>
				<Tab
					label='Shapes'
					{...a11yProps(1)}
					icon={<InterestsIcon />}
				/>
				<Tab label='Images' {...a11yProps(2)} icon={<ImageIcon />} />
				<Tab
					label='Texts'
					{...a11yProps(3)}
					icon={<FormatColorTextIcon />}
				/>
				<Tab label='Draw' {...a11yProps(4)} icon={<DrawIcon />} />
			</Tabs>

			<PanelSidebar value={value} index={0}>
				{/* Templatessssssssssssss */}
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
						<Button sx={{ color: '#666' }}>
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
										onClick={() =>
											onAddTemplate(el.metadata)
										}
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
			</PanelSidebar>
			<PanelSidebar value={value} index={1}>
				{/* Shapes */}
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
						<div>Shapes</div>
						<Button sx={{ color: '#666' }}>
							<KeyboardDoubleArrowLeftIcon />
						</Button>
					</Flex>

					<Grid gap={3} columns={[2]}>
						{shapes.map((el, i) => {
							return (
								<Flex
									key={i}
									onClick={() => onAddShape(el.type)}
									sx={{
										alignItems: 'center',
										cursor: 'pointer',
									}}
								>
									<img
										src={el.previewImage}
										alt='Preview for shapes'
										style={{
											width: '-webkit-fill-available',
										}}
									/>
								</Flex>
							);
						})}
					</Grid>
				</Box>
			</PanelSidebar>
			<PanelSidebar value={value} index={2}>
				{/* Images */}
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
						<Button sx={{ color: '#666' }}>
							<KeyboardDoubleArrowLeftIcon />
						</Button>
					</Flex>

					<Grid gap={2} columns={[2]}>
						{images.map((el, i) => {
							const imageUrl = `http://127.0.0.1:4354/images/image.assets/${el}`;
							return (
								<Flex
									key={i}
									onClick={() => onAddImage(imageUrl)}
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
							<Upload images={images} setImages={setImages} />
						</Flex>
					</Grid>
				</Box>
			</PanelSidebar>
			<PanelSidebar value={value} index={3}>
				{/* Text */}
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
						<div>Texts</div>
						<Button sx={{ color: '#666' }}>
							<KeyboardDoubleArrowLeftIcon />
						</Button>
					</Flex>

					<Grid sx={{ gridTemplateRows: 'repeat(3, 50px)' }}>
						<Flex
							sx={{
								paddingLeft: '1rem',
								fontSize: '1.66rem',
								alignItems: 'center',
								fontWeight: 700,
								background: '#f5f5f5',
								borderRadius: '10px',
								cursor: 'pointer',
							}}
							onClick={addHeading}
						>
							Add a heading
						</Flex>
						<Flex
							sx={{
								paddingLeft: '1rem',
								fontSize: '1.12rem',
								alignItems: 'center',
								fontWeight: 500,
								background: '#f5f5f5',
								borderRadius: '10px',
								cursor: 'pointer',
							}}
							onClick={addSubHeading}
						>
							Add a subheading
						</Flex>
						<Flex
							sx={{
								paddingLeft: '1rem',
								fontSize: '0.76rem',
								alignItems: 'center',
								fontWeight: 300,
								background: '#f5f5f5',
								borderRadius: '10px',
								cursor: 'pointer',
							}}
							onClick={addBodyText}
						>
							Add a litle bit of body text
						</Flex>
					</Grid>
				</Box>
			</PanelSidebar>

			<PanelSidebar value={value} index={4}>
				{/* Draw */}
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
						<div>Draw</div>
						<Button sx={{ color: '#666' }}>
							<KeyboardDoubleArrowLeftIcon />
						</Button>
					</Flex>

					<Grid sx={{ gridTemplateRows: 'repeat(2, 30px)' }}>
						<button onClick={onToggleDraw}>Toggle Draw</button>
						<button onClick={onToggleBrush}>Toggle Brush</button>
					</Grid>
				</Box>
			</PanelSidebar>
		</Box>
	);
};

export default Panel;
