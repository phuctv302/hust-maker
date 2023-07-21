// components/ProtectedRoute.js
import React, { useEffect } from 'react';
import { getAuthTokenFromCookie } from '../../utils/cookie';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setDesign } from '../slice/AppSlice';

const ProtectedDesignRoute = (WrappedComponent: React.FC) => {
	const WithProtectedRoute = (props: any) => {
		const router = useRouter();
		const dispatch = useAppDispatch();

		const currentUser = useAppSelector((state) => state.app.currentUser);

		const fetchData = async () => {
			try {
				const design = await fetchDesignData(router.query.designId as string);
				dispatch(setDesign(design));

				return <WrappedComponent {...props} />;
			} catch (err) {
				console.error('Error fetch design: ', err);
				router.push('/error?message=authorization' )
			}
		};

		useEffect(() => {
			if (!router.isReady || !currentUser) {
				return;
			}

			fetchData();
		}, [router.isReady, currentUser]);

		// If the token is present or the router is not ready yet, render the component
		return <WrappedComponent {...props} />;
	};

	return WithProtectedRoute;
};


async function fetchDesignData(designId: string) {
	const token = getAuthTokenFromCookie();
	const url = `http://localhost:4354/api/v1/designs/${designId}`;
	const res = await axios.get(url, {
		headers: {
			Authorization: `Bearer ${token}`,
		},
	});

	if (res.data.status === 'success') {
		return res.data.data;
	}

	return null;
}

export default ProtectedDesignRoute;
