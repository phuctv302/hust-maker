import type { NextPage } from 'next';
import Head from 'next/head';
import LoginForm from '../components/LoginForm';

import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { getAuthTokenFromCookie } from '../utils/cookie';
import { useEffect } from 'react';

const Home: NextPage = () => {
	const router = useRouter();

	const token = getAuthTokenFromCookie();

	useEffect(() => {
		if (!router.isReady) {
			return;
		}

		if (token) {
			router.replace('/');
		}
	}, [router.isReady]);

	return (
		<div>
			<Head>
				<title>Login Page</title>
				<meta
					name='viewport'
					content='width=device-width, initial-scale=1'
				/>
				<link rel='icon' href='/favicon.ico' />
			</Head>
			<main className='vh-100 d-flex justify-content-center align-items-center'>
				<LoginForm />
			</main>
		</div>
	);
};

export default Home;
