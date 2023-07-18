import React, { useRef, useState, useEffect } from 'react';

import { Input, Tabs } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { Flex, Box } from 'theme-ui';

interface LiveSearchProps {}

export function TemplatesTab() {
	return <div>
		{new Array(100).fill('aaaaa').map((el, index) => {
			return <div key={index}>{el}</div>
		})}
	</div>;
}

export function DesignsTab() {
	return <>Designs</>;
}

const tabItems = [
	{ label: 'Templates', key: '1', children: <TemplatesTab /> },
	{ label: 'Designs', key: '2', children: <DesignsTab /> },
];

const LiveSearch: React.FC<LiveSearchProps> = ({}) => {
	const [showDropdown, setShowDropdown] = useState<boolean>(false);
	const dropdownRef = useRef<HTMLElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		document.addEventListener('click', handleClick);

		return () => {
			// Remove the click event listener when the component is unmounted
			document.removeEventListener('click', handleClick);
		};
	}, []);

	const handleClick = (event: MouseEvent) => {
		// Check if the clicked element is within the component (input or dropdown)
		if (
			!inputRef.current.contains(event.target as Node) &&
			!dropdownRef.current?.contains(event.target as Node)
		) {
			setShowDropdown(false);
		}
	};

	return (
		<div style={{ position: 'relative', width: '400px' }} ref={inputRef}>
			<Input
				size='large'
				placeholder='Search your templates or designs'
				prefix={<SearchOutlined />}
				onFocus={() => setShowDropdown(true)}
				onBlur={(e) => {
					if (!dropdownRef.current.contains(e.relatedTarget)) {
						setShowDropdown(false);
					}
				}}
			/>

			{showDropdown && (
				<Flex
					ref={dropdownRef}
					sx={{
						position: 'absolute',
						left: 0,
						background: '#fff',
						width: '100%',
						flexDirection: 'column',
						maxHeight: '500px',
						overflowY: 'auto',
						scrollbarGutter: 'stable',
						zIndex: 9999
					}}
				>
					<Box>
						<Tabs
							defaultActiveKey='1'
							type='card'
							size='small'
							items={tabItems}
							centered
						/>
					</Box>
				</Flex>
			)}
		</div>
	);
};

export default LiveSearch;
