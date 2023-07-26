import React, { useContext, useEffect, useState } from 'react';
import { fabric } from 'fabric';
import { FabricJSEditor } from 'fabricjs-react';
import { v4 as uuid } from 'uuid';
import axios, { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { useCookies } from 'react-cookie';
import reactCSS from 'reactcss';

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
import Pencils from '../pencil/Pencil';
import FabricCanvasContext from '../canvas/CanvasContext';

import styles from './Panel.module.css';
import TemplatePanelContent from './TemplatePanelContent';
import ShapePanelContent from './ShapePanelContent';
import ImagePanelContent from './ImagePanelContent';
import TextPanelContent from './TextPanelContent';
import DrawPanelContent from './DrawPanelContent';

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
	const { isOpen, children, value, index, ...other } = props;

	const sidebarStyles = reactCSS({
		default: {
			open: {
				minWidth: '250px',
				transition: 'all 0.3s ease',
			},
			close: {
				maxWidth: 0,
				opacity: 0,
				transition: 'all 0.3s ease',
			},
		},
	});

	return (
		<div
			className={styles['panel-sidebar']}
			role='tabpanel'
			hidden={value !== index}
			id={`vertical-tabpanel-${index}`}
			{...other}
			style={isOpen ? sidebarStyles.open : sidebarStyles.close}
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
	const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

	const handleChange = (event: React.SyntheticEvent, newValue: any) => {
		setIsSidebarOpen(true);
		setValue(newValue);
	};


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
				onClick={() => setIsSidebarOpen(true)}
				onChange={handleChange}
				aria-label='Vertical tabs example'
				sx={{
					borderRight: 1,
					borderColor: 'divider',
					width: '-webkit-fill-available',
					overflow: 'auto',
				}}
			>
				<Tab label='Templates' {...a11yProps(0)} icon={<ViewListIcon />} />
				<Tab label='Shapes' {...a11yProps(1)} icon={<InterestsIcon />} />
				<Tab label='Images' {...a11yProps(2)} icon={<ImageIcon />} />
				<Tab label='Texts' {...a11yProps(3)} icon={<FormatColorTextIcon />} />
				<Tab label='Draw' {...a11yProps(4)} icon={<DrawIcon />} />
			</Tabs>

			{/* Panel content */}
			<PanelSidebar value={value} index={0} isOpen={isSidebarOpen}>
				<TemplatePanelContent setIsSidebarOpen={setIsSidebarOpen} />
			</PanelSidebar>

			<PanelSidebar value={value} index={1} isOpen={isSidebarOpen}>
				<ShapePanelContent setIsSidebarOpen={setIsSidebarOpen} />
			</PanelSidebar>

			<PanelSidebar value={value} index={2} isOpen={isSidebarOpen}>
				<ImagePanelContent setIsSidebarOpen={setIsSidebarOpen} />
			</PanelSidebar>
			
			<PanelSidebar value={value} index={3} isOpen={isSidebarOpen}>
				<TextPanelContent setIsSidebarOpen={setIsSidebarOpen} />
			</PanelSidebar>

			<PanelSidebar value={value} index={4} isOpen={isSidebarOpen}>
				<DrawPanelContent setIsSidebarOpen={setIsSidebarOpen} />
			</PanelSidebar>
		</Box>
	);
};

export default Panel;
