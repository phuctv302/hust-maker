/**
 * @brief Projects page (opened from projects tab in sider)
 */

import React, { useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

import { CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle } from '@coreui/react';

// antd
import { Button } from 'antd';
import { Typography, Tabs } from 'antd';

// mui
import AddIcon from '@mui/icons-material/Add';
import { Flex, Box } from 'theme-ui';

import GeneralLayout from '../../layouts/general/GeneralLayout';
import DesignsTab from '../../components/tab/content/DesignsTab';
import AssetsTab from '../../components/tab/content/AssetsTab';
import TemplatesTab from '../../components/tab/content/TemplatesTab';
import { TabItem } from '../../components/tab/Tab';
import Filters from '../../components/filter/ProjectFilters';
import ProtectedRoute from '../../components/auth/ProtectedRoute';
import { toast } from 'react-toastify';
import { getAuthTokenFromCookie } from 'utils/cookie';

const { Title } = Typography;

const Projects: React.FC = () => {
	const [filters, setFilters] = useState<any>({});
	const [tabKey, setTabKey] = useState<string>('1');

	const router = useRouter();

	const handleFiltersChange = (filters: any) => {
		setFilters(filters);
	};

	const createNewItem = async (e: MouseEvent, type: string) => {
		e.preventDefault();

		if (type === 'template') {
			const newTemplate = await createNewTemplate();
			if (newTemplate) {
				router.replace(`/templates/${newTemplate.id || newTemplate._id}`);
			}
		}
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
					<CDropdown>
						<CDropdownToggle
							color='light'
							style={{
								background: '#f5f5f5',
								fontWeight: 500,
							}}
						>
							<AddIcon />
							Add new
						</CDropdownToggle>
						<CDropdownMenu>
							<CDropdownItem href='#'>Create new design</CDropdownItem>
							<CDropdownItem onClick={(e) => createNewItem(e, 'template')}>Create new template</CDropdownItem>
							<CDropdownItem href='#'>Upload image asset</CDropdownItem>
						</CDropdownMenu>
					</CDropdown>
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
		</GeneralLayout>
	);
};

async function createNewTemplate() {
	try {
		const token = getAuthTokenFromCookie();

		const url = 'http://localhost:4354/api/v1/templates';
		const res = await axios.post(url, null, {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});

		if (res.data.status === 'success') {
			return res.data.data;
		}

		return null;
	} catch (err) {
		console.error(err);
		toast.error(err.response.data.message);
	}
}

export default ProtectedRoute(Projects);
