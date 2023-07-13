import React, {RefObject, useContext} from 'react';
import { Grid } from 'theme-ui';

import {
	CDropdown,
	CDropdownToggle,
	CDropdownMenu,
} from '@coreui/react';

import {
	TopButton,
	LeftButton,
	RightButton,
	MiddleButton,
	CenterButton,
	BottomButton
} from './GeneralButton';

import FabricCanvasContext from '../../canvas/CanvasContext';

interface PositionToolProps {
	activeObjects: fabric.Object[]
}

const PositionTool: React.FC<PositionToolProps> = ({activeObjects}) => {
	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	const handleClick = (position: string) => {
		if (!activeObjects || !position) {
			return;
		}

		const activeSelection = canvas.current.getActiveObject() as fabric.ActiveSelection;
		// console.log('Selection: ', activeSelection.type);

		switch (position) {
			case 'top':
				activeObjects.forEach(el => {
					// el.set({
					// 	top: el.height / 2 * el.scaleY + el.strokeWidth/2 
					// });
					el.set({
						top: - activeSelection.height/2 + el.height/2*el.scaleY + el.strokeWidth
					});
					el.setCoords();
				})
				break;
			case 'left':
				activeObjects.forEach(el => {
					// el.set({
					// 	left: el.width / 2 * el.scaleX + el.strokeWidth/2 
					// });
					el.set({
						left: - activeSelection.width/2 + el.width/2*el.scaleX + el.strokeWidth
					})
					el.setCoords();
				})
				break;
			case 'middle':
				activeObjects.forEach(el => {
					// el.centerV();
					el.set({
						top: 0,
					}).setCoords();
				});
				break;
			case 'center':
				activeObjects.forEach(el => {
					// el.centerH();
					el.set({
						left: 0
					}).setCoords();
				});
				break;
			case 'bottom':
				activeObjects.forEach(el => {
					// el.set({
					// 	top: canvas.current.height - el.height / 2 * el.scaleY - el.strokeWidth/2
					// });
					el.set({
						top: (activeSelection.height - el.height * el.scaleY - el.strokeWidth ) / 2
					});
					el.setCoords();
				});
				break;
			case 'right':
				activeObjects.forEach(el => {
					// el.set({
					// 	left: canvas.current.width - el.width / 2 * el.scaleX - el.strokeWidth/2
					// });
					el.set({
						left: (activeSelection.width - el.width * el.scaleX - el.strokeWidth ) / 2
					});
					el.setCoords();
				});
				break;

			default:
				break;
		}

		canvas.current.renderAll();
	}

	return (
		<CDropdown direction='center' autoClose='outside'>
			<CDropdownToggle color='light'>Position</CDropdownToggle>
			<CDropdownMenu>
				<Grid padding='5px 8px' sx={{ gridTemplateColumns: '1fr 1fr' }}>
					<TopButton onClick={() => handleClick('top')} />
					<LeftButton onClick={() => handleClick('left')} />
					<MiddleButton onClick={() => handleClick('middle')} />
					<CenterButton onClick={() => handleClick('center')} />
					<BottomButton onClick={() => handleClick('bottom')} />
					<RightButton onClick={() => handleClick('right')} />
				</Grid>
			</CDropdownMenu>
		</CDropdown>
	);
};

export default PositionTool;
