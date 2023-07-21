import axios from 'axios';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import { Button } from '@mui/material';
import { Typography } from 'antd';
import { Flex, Box } from 'theme-ui';
import Link from 'next/link';
import { useAppSelector } from '@store/hooks';
import ProtectedPage from '@components/auth/ProtectedPage';
import ProtectedRoute from '@components/auth/ProtectedRoute';
import { getAuthTokenFromCookie } from 'utils/cookie';

const { Paragraph } = Typography;

interface InvitationProps {}

const Invitation: React.FC<InvitationProps> = ({}) => {
	const [permission, setPermission] = useState(null);
	const [isLoading, setIsLoading] = useState(false);

	const router = useRouter();

	const currentUser = useAppSelector((state) => state.user.currentUser);

	const handleClickAcceptButton = async () => {
		if (!router.isReady){
			toast.error('Something went wrong! Try again in a few seconds');
			return;
		}

		const newPermission = await acceptPermission(router.query.invitationToken as string);
		setPermission(newPermission);
	}

	const fetchData = async () => {
		setIsLoading(true);
		const permission = await getPermission(
			router.query.invitationToken as string
		);
		setPermission(permission);
		setIsLoading(false);
	};

	useEffect(() => {
		if (!router.isReady) {
			return;
		}

		fetchData();
	}, [router.isReady]);

	let InvitationContent: React.ReactNode;
	if (!permission) {
		InvitationContent = (
			<Flex
				sx={{
					alignItems: 'center',
					justifyItems: 'flex-start',
					flexDirection: 'column',
				}}
			>
				<Box>
					<Paragraph>Invalid token</Paragraph>
				</Box>
				<Box>
					<Link href='/'>
						<Button>Go to home page</Button>
					</Link>
				</Box>
			</Flex>
		);
	} 
	if (permission){
		if (permission.status === 'pending' && currentUser.id == permission.user){
			InvitationContent = (
				<Flex
					sx={{
						alignItems: 'center',
						justifyItems: 'flex-start',
						flexDirection: 'column',
					}}
				>
					<Box>
						<Paragraph>
							Accept invitation to starting collaborating edit
						</Paragraph>
					</Box>
					<Box>
						<Button onClick={handleClickAcceptButton}>Accept</Button>
					</Box>
				</Flex>
			);
		}

		if (permission.status === 'accepted' && currentUser.id == permission.user){
			InvitationContent = (
				<Flex
					sx={{
						alignItems: 'center',
						justifyItems: 'flex-start',
						flexDirection: 'column',
					}}
				>
					<Box>
						<Paragraph>You have accepted invitation</Paragraph>
					</Box>
					<Box>
						<Link href={`/designs/${permission.design}`}>
							<Button>Visit Design</Button>
						</Link>
					</Box>
				</Flex>
			);
		}

		if (currentUser.id != permission.user){
			InvitationContent = (
				<Flex
					sx={{
						alignItems: 'center',
						justifyItems: 'flex-start',
						flexDirection: 'column',
					}}
				>
					<Box>
						<Paragraph>
							Wrong account. You are logging in with email{' '}
							{currentUser?.email}
						</Paragraph>
					</Box>
					<Box>
						<Paragraph>
							If you want to accept this invitation. Please{' '}
							<Link href='/'>log out</Link>
						</Paragraph>
					</Box>
				</Flex>
			);
		}
	}

	return (
		<ProtectedPage>
			<Flex sx={{ alignItems: 'center', justifyContent: 'center' }}>
				{isLoading ? (
					<div>Loading ...</div>
				) : (
					<Flex
						sx={{
							alignItems: 'center',
							justifyContent: 'flex-start',
							flexDirection: 'column',
						}}
					>
						<Box>
							<img
								width={200}
								height={200}
								src='/invitation.svg'
								alt='invitation'
							/>
						</Box>
						<Box>{InvitationContent}</Box>
					</Flex>
				)}
			</Flex>
		</ProtectedPage>
	);
};

async function getPermission(token: string) {
	try {
		const accessToken = getAuthTokenFromCookie();
		const url = `http://localhost:4354/api/v1/permissions/${token}`;
		const res = await axios.get(url, {
			headers: {
				Authorization: `Bearer ${accessToken}`
			}
		});

		console.log(res.data);

		if (res.data.status === 'success') {
			return res.data.data;
		}

		return null;
	} catch (err) {
		console.log(err);
		return null;
	}
}

async function acceptPermission(token: string){
	try {
		const authToken = getAuthTokenFromCookie();
		const url = `http://localhost:4354/api/v1/permissions/${token}`;
		const res = await axios.patch(url, null, {
			headers: {
				Authorization: `Bearer ${authToken}`
			}
		});

		console.log(res.data);

		if (res.data.status === 'success') {
			return res.data.data;
		}

		return null;
	} catch (err) {
		console.log(err);
		return null;
	}
}

export default ProtectedRoute(Invitation);
