import React, { useState } from 'react';
import { Router, useRouter } from 'next/router';

// antd
import { Button } from 'antd';
import { Typography, Tabs } from 'antd';

// mui
import CategoryIcon from '@mui/icons-material/Category';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ImportExportIcon from '@mui/icons-material/ImportExport';
import AddIcon from '@mui/icons-material/Add';
import { Flex, Box } from 'theme-ui';

import GeneralLayout from '../../layouts/general/GeneralLayout';
import Filter from '../../components/filter/Filter';
import DesignsTab from '../../components/tab/content/DesignsTab';
import AssetsTab from '../../components/tab/content/AssetsTab';
import TemplatesTab from '../../components/tab/content/TemplatesTab';
import { TabItem } from '../../components/tab/Tab';
import Filters from '../../components/filter/Filters';

const { Title } = Typography;

const Projects: React.FC = () => {
	const [filters, setFilters] = useState<any>({});
	const [tabKey, setTabKey] = useState<string>('1');

	const handleFiltersChange = (filters: any) => {
		setFilters(filters);
	};

	// tabs
	const tabItemProps = { filters, tabKey };
	const tabItems: TabItem[] = [
		{
			label: 'Designs',
			key: '1',
			children: <DesignsTab {...tabItemProps} />,
		},
		{
			label: 'Assets',
			key: '2',
			children: <AssetsTab {...tabItemProps} />,
		},
		{
			label: 'Templates',
			key: '3',
			children: <TemplatesTab {...tabItemProps} />,
		},
	];

	return (
		<GeneralLayout>
			<div style={{ padding: '24px 32px 120px 16px' }}>
				<Flex
					sx={{
						alignItems: 'center',
						justifyContent: 'space-between',
					}}
				>
					<Box>
						<Title>Projects</Title>
					</Box>

					<Box>
						<Button
							style={{
								background: '#f5f5f5',
								fontWeight: 500,
							}}
							size='large'
							icon={<AddIcon />}
						>
							Add new
						</Button>
					</Box>
				</Flex>

				<Box padding='20px 0'>
					<Filters onChange={handleFiltersChange} tabKey={tabKey} />
				</Box>

				<Tabs
					onChange={(activeKey) => {
						setTabKey(activeKey);
						setFilters({});
					}}
					defaultActiveKey='1'
					centered
					items={tabItems}
				/>
			</div>
		</GeneralLayout>
	);
};

export default Projects;
