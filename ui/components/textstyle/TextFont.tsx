import React, { useState, useEffect, useContext, RefObject } from 'react';
import FontFaceObserver from 'fontfaceobserver';

import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import styled from '@emotion/styled';

import FabricCanvasContext from '../canvas/CanvasContext';
import { toast } from 'react-toastify';

const FontContainer = (font: string) => (
	<div style={{fontFamily: font}}>{font}</div>
);
interface TextFontProps {
	activeObjects: fabric.Object[] & fabric.Textbox[];
}

const fonts = [
	'Arial',
	'Dancing Script',
	'Inter',
	'Merriweather',
	'Montserrat',
	'Open Sans',
	'Oswald',
	'Pacifico',
	'Pinyon Script',
	'Roboto',
	'Roboto Condensed',
	'Roboto Mono',
	'Sedgwick Ave',
	'Ysabeau Infant',
];

const TextFont: React.FC<TextFontProps> = ({ activeObjects }) => {
	const [font, setFont] = useState(activeObjects[0].fontFamily);

	useEffect(() => {
		if (!activeObjects && font === activeObjects[0].fontFamily){
			return;
		}

		setFont(activeObjects[0].fontFamily);

	}, activeObjects);

	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);

	const handleChange = (event: SelectChangeEvent) => {
		const newFont = event.target.value;
		if (newFont === font) {
			return;
		}

		setFont(newFont);

		loadAndUse(newFont, () => {
			const originals = activeObjects.map((el: fabric.Textbox) => {
				return {
					id: el.id,
					fontFamily: el.fontFamily
				}
			})

			activeObjects[0].set({
				fontFamily: newFont,
			});
			canvas.current.fire('object:modified', {transform: {originals}});
			canvas.current.renderAll();
		});

	};

	return (
		<FormControl sx={{ m: 1, minWidth: 120, maxWidth: 120 }} size='small'>
			<Select
				labelId='select-text-font'
				id='demo-select-small'
				value={font}
				onChange={handleChange}
				sx={{fontFamily: font}}
			>
				{fonts.map((el, index) => (
					<MenuItem sx={{fontFamily: el}} key={index} value={el}>
						{el}
					</MenuItem>
				))}
			</Select>
		</FormControl>
	);
};

function loadAndUse(font:string, callback: () => void) {
	const myFont = new FontFaceObserver(font);
	myFont.load().then(function(){
		// when font is loaded, use it
		callback();
	}).catch(function(e){
		console.log(e);
		toast.error('Error loading font: ' + font);
	})
}

export default TextFont;
