import React, { useEffect } from 'react';
import { useRouter } from 'next/router';

import { Box, Flex } from 'theme-ui';
import Select, { SelectChangeEvent, SelectProps } from '@mui/material/Select';
import InputLabel from '@mui/material/InputLabel';
import MenuItem, { MenuItemProps } from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';

type MenuItemType = MenuItemProps & {
	label: string;
	default?: boolean;
};

type FilterProps = SelectProps & {
	prefixIcon?: React.ReactNode;
	label: string;
	filterType: string;
	onChangeFilter: (filterType: string, value: string) => void;
	disabled?: boolean
};

const Filter: React.FC<FilterProps> = ({ prefixIcon, label, filterType, onChangeFilter, disabled=false }) => {
	const router = useRouter();
	const handleChange = (event: SelectChangeEvent) => {
		setValue(event.target.value as string);
		router.push({pathname: router.pathname, query: {}});

		onChangeFilter(event.target.name, event.target.value);
	};


	let items: MenuItemType[];
	if (filterType === 'type') {
		items = [
			{ value: 'all', label: 'All', default: true },
			{ value: 'mine', label: 'My designs' },
			{ value: 'shared', label: 'Shared with you' },
		];
	}

	if (filterType === 'category') {
		items = [
			{ value: 'all', label: 'All', default: true },
			{ value: 'mug', label: 'Mug' },
			{ value: 'shirt', label: 'Shirt' },
		];
	}

	if (filterType === 'sort'){
		items = [
			{value: 'last_created', label: 'Recently created', default: true},
			{value: 'last_updated', label: 'Recently updated'},
			{value: 'first_created', label: 'Oldest created'},
		]
	}

	const defaultValue =
		(items.find((el) => el.default)?.value as string) ||
		(items[0].value as string);

	const [value, setValue] = React.useState<string>(defaultValue);

	return (
		<Box sx={{ minWidth: 120 }}>
			<FormControl fullWidth disabled={disabled}>
				<InputLabel
					children={
						<Flex sx={{ alignItems: 'center', columnGap: '3px' }}>
							{prefixIcon && (
								<div
									style={{ verticalAlign: 'middle' }}
									className='prefix-icon-wrapper'
								>
									{prefixIcon}
								</div>
							)}
							<div>{label}</div>
						</Flex>
					}
					id={`${label.toLowerCase()}-select-label`}
				></InputLabel>

				<Select
					sx={{ '.MuiInputBase-input': { padding: '12px 15px' } }}
					labelId={`${label.toLowerCase()}-select-label`}
					id={`${label.toLowerCase()}-select`}
					name={filterType}
					value={value}
					label={
						<Flex sx={{ alignItems: 'center', columnGap: '3px' }}>
							{prefixIcon && (
								<div
									style={{ verticalAlign: 'middle' }}
									className='prefix-icon-wrapper'
								>
									{prefixIcon}
								</div>
							)}
							<div>{label}</div>
						</Flex>
					}
					onChange={handleChange}
				>
					{items.map((item, index) => {
						return (
							<MenuItem key={index} value={item.value}>
								{item.label}
							</MenuItem>
						);
					})}
				</Select>
			</FormControl>
		</Box>
	);
};

export default Filter;
