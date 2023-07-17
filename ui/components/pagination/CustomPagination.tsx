import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

import type { PaginationProps } from 'antd';
import { Pagination } from 'antd';

interface CustomPaginationProps {
	total: number;
	pageSize: number;
	onChangePage: (page: number, pageSize: number) => void;
}

const CustomPagination: React.FC<CustomPaginationProps> = ({
	total,
	pageSize = 10,
	onChangePage,
}) => {
	const [defaultPage, setDefaultPage] = useState<number>();

	const router = useRouter();

	useEffect(() => {
		if (!router.isReady) {
			return;
		}
		setDefaultPage(parseInt(router.query.page as string) || 1);
	}, [router.isReady]);

	const onChange: PaginationProps['onChange'] = (page, pageSize) => {
		const { query } = router;

		if (query.page === page.toString()) {
			return;
		}

		const newQuery = { ...query, page };
		router.push({ pathname: router.pathname, query: newQuery });

		onChangePage(page, pageSize);
	};

	if (!defaultPage) {
		return <></>;
	}

	return (
		<Pagination
			defaultCurrent={defaultPage}
			total={total}
			onChange={onChange}
			pageSize={pageSize}
		/>
	);
};

export default CustomPagination;
