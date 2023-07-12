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
import CustomSlider from '../slider/CustomSlider';

interface BorderPickerProps {
	activeObjects: fabric.Object[];
}

let originalStates = [];
function setOriginalStates(newStates: Array<any>) {
	originalStates = newStates.map((el) => {
		return {
			id: el.id,
			stroke: el.stroke,
			strokeWidth: el.strokeWidth,
			strokeDashArray: el.strokeDashArray,
		};
	});
}

const BorderPicker: React.FC<BorderPickerProps> = ({ activeObjects }) => {
	const [borderType, setBorderType] = useState<string | null>(
		getBorderType(activeObjects)
	);
	const [borderWeight, setBorderWeight] = useState<number>(
		activeObjects[0].strokeWidth
	);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	const handleBorderType = (
		event: React.MouseEvent<HTMLElement>,
		newBorderType: string | null
	) => {
		if (newBorderType && newBorderType !== borderType) {
			setOriginalStates(activeObjects);

			switch (newBorderType) {
				case 'none':
					activeObjects[0].set({
						stroke: null,
						strokeWidth: 0,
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

			setBorderType(newBorderType);

			canvas.current.fire('object:modified:history', {
				originals: originalStates,
				target: [
					{
						id: activeObjects[0].id,
						stroke: activeObjects[0].stroke,
						strokeWidth: activeObjects[0].strokeWidth,
						strokeDashArray: activeObjects[0].strokeDashArray,
					},
				],
			});
		}
	};

	const handleBorderWeightChange = (newBorderWeight: number) => {
		setOriginalStates(activeObjects);

		if (newBorderWeight === 0) {
			setBorderType('none');

			activeObjects[0].set({
				stroke: null,
				strokeWidth: 0,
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
	};

	const handleBorderWeightCommitted = (
		originalValue: number,
		newValue: number
	) => {
		const originals = originalStates.map((el) => {
			el.strokeWidth = originalValue;
			if (originalValue === 0) {
				el.stroke = null;
			}

			return el;
		});

		canvas.current.fire('object:modified:history', {
			originals,
			target: [
				{
					id: activeObjects[0].id,
					stroke: activeObjects[0].stroke,
					strokeWidth: newValue,
				},
			],
		});
	};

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
				<CDropdownItem
					style={{
						backgroundColor: 'transparent',
						color: '#000',
						cursor: 'unset',
					}}
				>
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

				<CDropdownItem
					style={{
						backgroundColor: 'transparent',
						color: '#000',
						cursor: 'unset',
					}}
				>
					<CustomSlider
						title='Border weight'
						value={borderWeight}
						setValue={setBorderWeight}
						handleOnChange={handleBorderWeightChange}
						handleOnChangeCommitted={handleBorderWeightCommitted}
						step={1}
					/>
				</CDropdownItem>

				{borderWeight && (
					<CDropdownItem
						style={{
							backgroundColor: 'transparent',
							color: '#000',
							cursor: 'unset',
						}}
					>
						<Box padding='0 10px' title='Border color'>
							<ColorPicker
								activeObjects={activeObjects}
								objectKey='stroke'
							/>
						</Box>
					</CDropdownItem>
				)}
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
