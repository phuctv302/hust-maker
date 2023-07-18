import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Filters from '../../components/filter/Filters';
import { Pagination, Tabs } from 'antd';
import CustomPagination from '../../components/pagination/CustomPagination';

interface TestProps {}

// tabs
export function DesignsTab(props) {
	const [page, setPage] = useState(1);

	console.log('Designs: ', page);
	
	// apply when change filter
	useEffect(() => {
		if (props.tabKey !== '1'){
			return;
		}

		console.log('Fetch designs data with: ');
		console.log('filter:', props.filters);
		console.log('page:', 1);
		setPage(1);
	}, [props.filters]);


	return (
		<>
			Designs
			<Pagination
				current={page}
				total={10}
				pageSize={2}
				onChange={(page, size) => {
					setPage(page);
					console.log('Fetch designs data with: ');
					console.log('filter:', props.filters);
					console.log('page:', page);
				}}
			/>
		</>
	);
}
export function AssetsTab(props) {
	const [page, setPage] = useState(1);
	console.log('Assets: ', page);


	// apply when change filter
	useEffect(() => {
		if (props.tabKey !== '2'){
			return;
		}

		console.log('Fetch assets data with: ');
		console.log('filter:', props.filters);
		console.log('page:', 1);
		setPage(1);
	}, [props.filters]);

	return (
		<>
			Assets
			<Pagination
				current={page}
				total={5}
				pageSize={2}
				onChange={(page, size) => {
					setPage(page);
					console.log('Fetch assets data with: ');
					console.log('filter:', props.filters);
					console.log('page:', page);
				}}
			/>
		</>
	);
}

const Test: React.FC<TestProps> = ({}) => {
	const [filters, setFilters] = useState<any>({});
	const [tabKey, setTabKey] = useState<string>('1');

	const handleFiltersChange = (filters: any) => {
		setFilters(filters);
		console.log(filters);
	};

	// useEffect(() => {
	// 	setFilters({});
	// }, [tabKey]);

	const tabItems = [
		{
			label: 'Designs',
			key: '1',
			children: <DesignsTab filters={filters} tabKey={tabKey} />,
		},
		{
			label: 'Assets',
			key: '2',
			children: <AssetsTab filters={filters} tabKey={tabKey} />,
		},
	];

	return (
		<>
			<Filters onChange={handleFiltersChange} tabKey={tabKey} />

			<Tabs
				onChange={(activeKey) => {
					setTabKey(activeKey)
					setFilters({});
				}}
				defaultActiveKey='1'
				centered
				items={tabItems}
			/>
		</>
	);
};

export default Test;
