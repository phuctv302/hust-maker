import React, {useContext, useEffect, useState} from 'react';
import {toast} from 'react-toastify';
import axios from 'axios';
import { Socket } from 'socket.io-client';

import {Layout} from 'antd';
import { Flex, IconButton, Input } from 'theme-ui';
import { DownloadIcon, LogoIcon, GithubIcon } from './NavbarIcons';
import { Avatar, Stack } from '@mui/material';

import { SocketContext } from '../pages/designs/[designId]';

const {Header} = Layout;


interface MyHeaderProps {
	user: any,
	design: any
}

const MyHeader: React.FC<MyHeaderProps> = ({user, design}) => {
	const socket: Socket = useContext(SocketContext);

	const [designName, setDesignName] = useState<string>(design?.name || '');
	const [joiners, setJoiners] = useState([]);

	// update Joiners collab in header
	useEffect(() => {
		if (!socket || !user) {
			return;
		}

		function updateJoiners(users: Array<Object>) {
			console.log('[x] Update online joiners: ', users);
			const index = users.findIndex(el => el.id === user.id);
			users.unshift(users.splice(index, 1)[0]);
			setJoiners([...users]);
		}

		socket.on('update-online-joiners', updateJoiners);

		return () => {
			socket.off('update-online-joiners', updateJoiners);
		};
	}, [socket, user]);

	function stringToColor(string: string) {
		let hash = 0;
		let i;

		/* eslint-disable no-bitwise */
		for (i = 0; i < string.length; i += 1) {
			hash = string.charCodeAt(i) + ((hash << 5) - hash);
		}

		let color = '#';

		for (i = 0; i < 3; i += 1) {
			const value = (hash >> (i * 8)) & 0xff;
			color += `00${value.toString(16)}`.slice(-2);
		}
		/* eslint-enable no-bitwise */

		return color;
	}

	function stringAvatar(name: string) {
		return {
			sx: {
				bgcolor: stringToColor(name),
			},
			children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
		};
	}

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
								<Avatar key={ind} {...stringAvatar(el.name)} />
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
						<Avatar {...stringAvatar(user.name)} />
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
