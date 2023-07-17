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

const { Title } = Typography;

const Projects: React.FC = () => {
	const [filterBy, setFilterBy] = useState<string>();
	const [filterValue, setFilterValue] = useState<string>();
	const [tabKey, setTabKey] = useState<string>('1');

	const router = useRouter();

	const onChangeFilter = (filterType: string, value: string) => {
		if (filterType !== filterBy) {
			setFilterBy(filterType);
		}

		if (filterValue !== value) {
			setFilterValue(value);
		}
	};

	// tabs
	const tabItemProps = { filterBy, filterValue };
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

				<Box>
					<Flex
						padding='20px 0'
						sx={{
							alignItems: 'center',
							justifyContent: 'space-between',
						}}
					>
						<Flex
							sx={{
								alignItems: 'center',
								justifyContent: 'flex-start',
								columnGap: 20,
							}}
						>
							<Filter
								label='Type'
								prefixIcon={<FilterAltIcon />}
								filterType='type'
								onChangeFilter={onChangeFilter}
								disabled={tabKey === '2'}
							/>
							<Filter
								label='Category'
								prefixIcon={<CategoryIcon />}
								filterType='category'
								onChangeFilter={onChangeFilter}
								disabled={tabKey === '2' || tabKey === '3'}
							/>
						</Flex>

						<Box>
							<Filter
								label='Sort by'
								prefixIcon={<ImportExportIcon />}
								filterType='sort'
								onChangeFilter={onChangeFilter}
							/>
						</Box>
					</Flex>
				</Box>

				<Tabs
					onChange={(activeKey) => {
						setTabKey(activeKey);
						router.push({ pathname: router.pathname, query: {} });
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
