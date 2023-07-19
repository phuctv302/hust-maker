import React, {useContext, useEffect, useState} from 'react';
import {toast} from 'react-toastify';
import axios from 'axios';
import { Socket } from 'socket.io-client';

import {Layout} from 'antd';
import { Flex, IconButton, Input } from 'theme-ui';
import { DownloadIcon, LogoIcon, GithubIcon } from './NavbarIcons';
import { Avatar, Stack } from '@mui/material';

import { SocketContext } from '../pages/designs/[designId]';
import { useAppSelector } from '../store/hooks';
import DesignContext from '../pages/designs/DesignContext';

const {Header} = Layout;


interface MyHeaderProps {
}

const MyHeader: React.FC<MyHeaderProps> = ({}) => {
	const socket: Socket = useContext(SocketContext);
	const design: any = useContext(DesignContext);

	const [designName, setDesignName] = useState<string>(design?.name || '');
	const [joiners, setJoiners] = useState([]);

	// init design name
	useEffect(() => {
		if (!design){
			return;
		}

		if (design.name === designName){
			return;
		}

		setDesignName(design.name);
	}, [design]);

	const currentUser = useAppSelector(state => state.user.currentUser);

	// update Joiners collab in header
	useEffect(() => {
		if (!socket || !currentUser) {
			return;
		}

		function updateJoiners(users: Array<any>) {
			console.log('[x] Update online joiners: ', users);
			// shift the current user to the first 
			const index = users.findIndex(el => el.id === currentUser.id);
			users.unshift(users.splice(index, 1)[0]);
			setJoiners([...users]);
		}

		socket.on('update-online-joiners', updateJoiners);

		return () => {
			socket.off('update-online-joiners', updateJoiners);
		};
	}, [socket, currentUser]);


	function onChangeDesignName(e: React.ChangeEvent<HTMLInputElement>) {
		setDesignName(e.target.value);
	}

	async function onSaveDesignName(e: React.ChangeEvent<HTMLInputElement>) {
		if (e.target.value === design.name) {
			return;
		}

		// only update when having real change
		await updateDesignName(design.id, e.target.value);
	}

	return (
		<Header
			className='header'
			style={{ height: 'fit-content', padding: 0 }}
		>
			<Flex
				sx={{
					fontFamily: 'Mukta',
					height: '60px',
					background: 'linear-gradient(90deg, #00c4cc, #7d2ae8)',
					justifyContent: 'space-between',
					color: '#fff',
					padding: '0 1rem',
				}}
			>
				<Flex sx={{ alignItems: 'center' }}>
					<LogoIcon height='36px' />
				</Flex>

				<Flex sx={{ alignItems: 'center' }}>
					<Input
						sx={{
							textAlign: 'center',
							border: 'none',
							outline: 0,
						}}
						value={designName}
						onChange={onChangeDesignName}
						onBlur={onSaveDesignName}
						placeholder='New template'
					/>
				</Flex>

				<Flex sx={{ alignItems: 'center', columnGap: 5 }}>
					<Flex sx={{ alignItems: 'center' }}>
						{joiners.map((el, ind) => {
							if (!el) {
								return <div key={ind}></div>;
							}

							return (
								<Avatar key={ind} src={el.image} />
							);
						})}
					</Flex>

					<Flex sx={{ alignItems: 'center' }}>
						<IconButton>
							<DownloadIcon style={{ color: '#fff' }} />
						</IconButton>
						<a
							style={{
								color: '#fff',
								outline: 'none',
								marginLeft: '1rem',
							}}
							href='https://github.com/xorb/react-design-editor'
						>
							<IconButton>
								<GithubIcon />
							</IconButton>
						</a>
					</Flex>

					<Flex sx={{ alignItems: 'center' }}>
						<Avatar src={currentUser.image} />
					</Flex>
				</Flex>
			</Flex>
		</Header>
	);
};

// update design name
async function updateDesignName(designId: string, newName: string) {
	try {
		const url = `http://127.0.0.1:4354/api/v1/designs/${designId}`;
		const res = await axios.patch(url, {
			name: newName,
		});

		if (res.data.status === 'success') {
			return res.data.data;
		}
	} catch (err) {
		toast.error(
			err.response?.data?.message || 'Error updating Design name'
		);
	}
}

export default MyHeader;
