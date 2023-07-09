import React, { RefObject, useContext, useState, useEffect } from 'react';

import {
	CDropdown,
	CDropdownToggle,
	CDropdownMenu,
	CDropdownItem,
} from '@coreui/react';
import LineWeightIcon from '@mui/icons-material/LineWeight';
import FabricCanvasContext from '../canvas/CanvasContext';

import {
	NoneLineIcon,
	LargeDashIcon,
	SolidIcon,
	NormalDashIcon,
	SmallDashIcon,
} from './BorderIcon';
import { Box, Flex } from 'theme-ui';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Slider from '@mui/material/Slider';
import ColorPicker from '../colorpicker/ColorPicker';

interface BorderPickerProps {
	activeObjects: fabric.Object[];
}

const BorderPicker: React.FC<BorderPickerProps> = ({ activeObjects }) => {
	const [borderType, setBorderType] = useState<string | null>('none');
	const [borderWeight, setBorderWeight] = useState<number | number[]>(0);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	const handleBorderType = (
		event: React.MouseEvent<HTMLElement>,
		newBorderType: string | null
	) => {
		if (newBorderType && newBorderType !== borderType) {
			setBorderType(newBorderType);

			switch (newBorderType) {
				case 'none':
					activeObjects[0].set({
						stroke: null,
						strokeWidth: 0
					});

					canvas.current.fire('object:modified');
					canvas.current.requestRenderAll();
					break;
				case 'solid':
					activeObjects[0].set({
						stroke: activeObjects[0].stroke
							? activeObjects[0].stroke
							: '#000',
						strokeWidth: activeObjects[0].strokeWidth
							? activeObjects[0].strokeWidth
							: 1,
						strokeDashArray: [],
					});

					canvas.current.fire('object:modified');

					canvas.current.requestRenderAll();
					break;
				default:
					activeObjects[0].set({
						stroke: activeObjects[0].stroke
							? activeObjects[0].stroke
							: '#000',
						strokeWidth: activeObjects[0].strokeWidth
							? activeObjects[0].strokeWidth
							: 1,
						strokeDashArray: newBorderType
							.split(' ')
							.map((el: any) => Number(el)),
					});

					canvas.current.fire('object:modified');
					canvas.current.requestRenderAll();
					break;
			}
		}
	};

	const handleBorderWeightChange = (
		event: Event,
		newBorderWeight: number
	) => {
		setBorderWeight(newBorderWeight);

		if (newBorderWeight === 0){
			setBorderType('none');
			activeObjects[0].set({
				stroke: null,
				strokeWidth: 0
			});

			canvas.current.fire('object:modified');

			canvas.current.requestRenderAll();
		} else {
			setBorderType(borderType === 'none' ? 'solid' : borderType);

			activeObjects[0].set({
				stroke: activeObjects[0].stroke
					? activeObjects[0].stroke
					: '#000',
				strokeWidth: newBorderWeight,
			});

			canvas.current.fire('object:modified');

			canvas.current.requestRenderAll();
		}
	}


	// Initialize border state when selecting object
	useEffect(() => {
		if (!activeObjects) {
			return;
		}

		const curBorderType = getBorderType(activeObjects);
		setBorderType(curBorderType);
		setBorderWeight(activeObjects[0].strokeWidth);
	}, [activeObjects]);

	return (
		<CDropdown autoClose='outside'>
			<CDropdownToggle color='light'>
				<LineWeightIcon />
			</CDropdownToggle>

			<CDropdownMenu>
				<CDropdownItem style={{backgroundColor: 'transparent', color: '#000', cursor: 'unset'}}>
					<ToggleButtonGroup
						size='small'
						value={borderType}
						exclusive
						onChange={handleBorderType}
						aria-label='border type'
					>
						<ToggleButton value='none' aria-label='none stroke'>
							<NoneLineIcon />
						</ToggleButton>
						<ToggleButton value='solid' aria-label='solid stroke'>
							<SolidIcon />
						</ToggleButton>
						<ToggleButton
							value='12 2'
							aria-label='large dash stroke'
						>
							<LargeDashIcon />
						</ToggleButton>
						<ToggleButton
							value='6 2'
							aria-label='normal dash stroke'
						>
							<NormalDashIcon />
						</ToggleButton>
						<ToggleButton
							value='2 2'
							aria-label='small dash stroke'
						>
							<SmallDashIcon />
						</ToggleButton>
					</ToggleButtonGroup>
				</CDropdownItem>

				<CDropdownItem style={{backgroundColor: 'transparent', color: '#000', cursor: 'unset'}}>
					<Box padding={10} title='Border weight'>
						<div>Border weight</div>
						<Slider
							size='small'
							defaultValue={activeObjects?.[0].strokeWidth || 0}
							value={borderWeight}
							aria-label='Small'
							valueLabelDisplay='auto'
							onChange={handleBorderWeightChange}
						/>
					</Box>
				</CDropdownItem>

				{borderWeight && (<CDropdownItem style={{backgroundColor: 'transparent', color: '#000', cursor: 'unset'}}>
					<Box padding='0 10px' title='Border color'>
						<ColorPicker activeObjects={activeObjects} objectKey='stroke'/>
					</Box>
				</CDropdownItem>)}
				
			</CDropdownMenu>
		</CDropdown>
	);
};

function getBorderType(activeObjects: fabric.Object[]): string {
	if (!activeObjects[0].stroke) {
		return 'none';
	}

	if (
		Array.isArray(activeObjects[0].strokeDashArray) &&
		activeObjects[0].strokeDashArray.length === 0
	) {
		return 'solid';
	}

	return activeObjects[0].strokeDashArray
		? activeObjects[0].strokeDashArray.join(' ')
		: 'solid';
}

export default BorderPicker;
