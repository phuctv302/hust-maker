import React, { RefObject, useContext, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { Socket } from 'socket.io-client';
import Link from 'next/link';

import AddIcon from '@mui/icons-material/Add';
import { IconButton } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { Layout } from 'antd';
import Tooltip from '@mui/material/Tooltip';
import { Box, Flex } from 'theme-ui';
import { Avatar, AvatarGroup, Button, TextField } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBackIosNew';
import { Typography } from 'antd';
import { EyeOutlined, EditOutlined } from '@ant-design/icons';
import { Select } from 'antd';

import { SocketContext } from '@pages/designs/[designId]';
import { useAppSelector } from '@store/hooks';
import FabricCanvasContext from '@components/canvas/CanvasContext';
import CustomDropdown from '@components/dropdown/Dropdown';
import { getAuthTokenFromCookie } from 'utils/cookie';

const { Header } = Layout;
const { Text } = Typography;

const VISIBLE_AVATARS = 3;

interface MyHeaderProps {}

function PermissionItem({
	id,
	name,
	email,
	status,
	type,
	onChange,
	image,
	disabled,
}) {
	const handleChangeAccess = (value: string) => {
		onChange(id, value);
	};

	return (
		<Box
			padding='10px 6px'
			sx={{
				':hover': { background: '#f5f5f5' },
				borderRadius: '8px',
			}}
		>
			<Flex
				sx={{
					alignItems: 'center',
					justifyContent: 'space-between',
				}}
			>
				<Box sx={{ flexGrow: 1, width: '100px' }}>
					<Flex
						sx={{
							alignItems: 'center',
							justifyContent: 'flex-start',
							columnGap: '10px',
						}}
					>
						<Box>
							<Avatar src={image} />
						</Box>
						<Flex
							sx={{
								alignItems: 'flex-start',
								justifyContent: 'space-between',
								flexDirection: 'column',
								padding: '0 5px',
								width: '-webkit-fill-available',
							}}
						>
							<Box sx={{ width: '-webkit-fill-available' }}>
								<Text ellipsis={{ tooltip: name }} strong>
									{name}
								</Text>
							</Box>
							<Box sx={{ width: '-webkit-fill-available' }}>
								<Text ellipsis={{ tooltip: email }}>
									{status === 'pending' ? 'Pending' : email}
								</Text>
							</Box>
						</Flex>
					</Flex>
				</Box>

				<Box>
					<Select
						disabled={disabled}
						size='middle'
						defaultValue={type}
						style={{ width: '110px' }}
						onChange={handleChangeAccess}
						options={[
							{ value: 'view', label: 'Can view' },
							{ value: 'edit', label: 'Can edit' },
						]}
					/>
				</Box>
			</Flex>
		</Box>
	);
}

function InvitationForm() {
	const [access, setAccess] = useState('view');
	const [email, setEmail] = useState('');
	const [isValidEmail, setIsValidEmail] = useState(true);
	const [permissions, setPermissions] = useState([]);
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const design = useAppSelector((state) => state.user.design);
	const currentUser = useAppSelector((state) => state.user.currentUser);

	useEffect(() => {
		const fetchData = async () => {
			setIsLoading(true);
			const permissions = await getPermissionsInDesign(design.id);
			setPermissions(permissions);
			setIsLoading(false);
		};

		fetchData();
	}, []);

	const handleChangeAccess = (value: string) => {
		setAccess(value);
	};

	const handleChangePermission: any = async (id: string, value: string) => {
		await updatePermission(id, value);
	};

	const handleChangeTextfield = (
		event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
	) => {
		setEmail(event.target.value);
	};

	const handleBlurTextfield = () => {
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		setIsValidEmail(emailRegex.test(email));
	};

	const sendEmailInvitation = async () => {
		if (!isValidEmail && !email) {
			return;
		}

		const permission = await sendInvitation(email, access, design.id);
		if (permission) {
			toast.success('Send invitation successfully!');
			setPermissions([...permissions, permission]);
		}
	};

	return (
		<Flex
			sx={{
				padding: '10px 16px',
				width: '400px',
				flexDirection: 'column',
				rowGap: '10px',
				alignItems: 'flex-start',
				justifyContent: 'space-between',
				position: 'relative',
			}}
		>
			{currentUser.id == design.user.id && (
				<Box sx={{ width: '100%' }}>
					<Flex
						sx={{
							alignItems: 'flex-start',
							justifyContent: 'space-between',
						}}
					>
						<Box sx={{ flexGrow: 1 }}>
							<TextField
								fullWidth
								size='small'
								type='email'
								onChange={handleChangeTextfield}
								placeholder='Add emails'
								error={!isValidEmail}
								helperText={
									!isValidEmail && 'Invalid email address'
								}
								onBlur={handleBlurTextfield}
							/>
						</Box>

						<Box>
							<Select
								size='large'
								defaultValue='view'
								style={{ width: '80px' }}
								onChange={handleChangeAccess}
								options={[
									{ value: 'view', label: 'View' },
									{ value: 'edit', label: 'Edit' },
								]}
							/>
						</Box>
					</Flex>
				</Box>
			)}

			<Box sx={{ width: '100%' }}>
				<Flex
					sx={{
						flexDirection: 'column',
						alignItems: 'flex-start',
						justifyContent: 'flex-start',
					}}
				>
					<Text strong>Accessed users</Text>

					<Box sx={{ width: '100%', overflowY: 'scroll', maxHeight: 300 }}>
						<Box
							padding='10px 6px'
							sx={{
								background: '#f5f5f5',
								borderRadius: '8px',
							}}
						>
							<Flex
								sx={{
									alignItems: 'center',
									justifyContent: 'flex-start',
									columnGap: '10px',
								}}
							>
								<Box>
									<Avatar src={design.user.image} />
								</Box>
								<Flex
									sx={{
										alignItems: 'flex-start',
										justifyContent: 'space-between',
										flexDirection: 'column',
										padding: '0 5px',
										width: '-webkit-fill-available',
									}}
								>
									<Box
										sx={{
											width: '-webkit-fill-available',
										}}
									>
										<Text
											ellipsis={{
												tooltip: design.user.name,
											}}
											strong
										>
											{design.user.name}
										</Text>
									</Box>
									<Box
										sx={{
											width: '-webkit-fill-available',
										}}
									>
										<Text>Creator</Text>
									</Box>
								</Flex>
							</Flex>
						</Box>

						{isLoading ? (
							<div>Loading...</div>
						) : (
							permissions.map((el, index) => {
								return (
									<PermissionItem
										disabled={
											currentUser.id != design.user.id
										}
										id={el.id}
										key={index}
										name={el.user.name}
										email={el.user.email}
										type={el.type}
										status={el.status}
										image={el.user.image}
										onChange={handleChangePermission}
									/>
								);
							})
						)}
					</Box>
				</Flex>
			</Box>

			{currentUser.id == design.user.id && (
				<Box sx={{ width: '100%' }}>
					<Button
						variant='contained'
						fullWidth
						onClick={sendEmailInvitation}
					>
						Send
					</Button>
				</Box>
			)}
		</Flex>
	);
}

async function updatePermission(id: string, type: string) {
	try {
		const token = getAuthTokenFromCookie();

		const url = `http://localhost:4354/api/v1/permissions/${id}`;
		const res = await axios.patch(
			url,
			{ type },
			{
				headers: {
					Authorization: `Bearer ${token}`,
				},
			}
		);

		if (res.data.status === 'success') {
			return res.data.data;
		}

		return null;
	} catch (err) {
		console.log(err);
		toast.error(err.response.data.message);
	}
}

async function getPermissionsInDesign(designId: string) {
	try {
		const token = getAuthTokenFromCookie();

		const url = `http://localhost:4354/api/v1/designs/${designId}/permissions`;
		const res = await axios.get(url, {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});

		if (res.data.status === 'success') {
			return res.data.data;
		}

		return null;
	} catch (err) {
		console.log(err);
		toast.error(err.response?.data?.message);
	}
}

async function sendInvitation(email: string, access: string, designId: string) {
	try {
		const token = getAuthTokenFromCookie();

		const url = 'http://localhost:4354/api/v1/permissions';
		const res = await axios.post(
			url,
			{ email, access, designId },
			{
				headers: {
					Authorization: `Bearer ${token}`,
				},
			}
		);

		if (res.data.status === 'success') {
			return res.data.data;
		}

		return null;
	} catch (err) {
		console.log(err);
		toast.error(err.response.data.message);
	}
}

const MyHeader: React.FC<MyHeaderProps> = ({}) => {
	const socket: Socket = useContext(SocketContext);
	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);
	const design = useAppSelector((state) => state.user.design);

	const [designName, setDesignName] = useState<string>(design?.name || '');
	const [joiners, setJoiners] = useState([]);

	// init design name
	useEffect(() => {
		if (!design) {
			return;
		}

		if (design.name === designName) {
			return;
		}

		setDesignName(design.name);
	}, [design]);

	const currentUser = useAppSelector((state) => state.user.currentUser);

	// update Joiners collab in header
	useEffect(() => {
		if (!socket || !currentUser) {
			return;
		}

		function updateJoiners(users: Array<any>) {
			console.log('[x] Update online joiners: ', users);
			// shift the current user to the first
			const index = users.findIndex((el) => el.id === currentUser.id);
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

	async function onSaveDesignName(e: React.FocusEvent<HTMLInputElement>) {
		if (e.target.value === design.name) {
			return;
		}

		// only update when having real change
		await updateDesignName(design.id, e.target.value);
	}

	const downloadImage = () => {
		let zoom = canvas.current.getZoom();
		if (zoom > 1) {
			zoom = 1;
		}
		const transform = canvas.current.viewportTransform.slice();
		canvas.current.viewportTransform = [zoom, 0, 0, zoom, 0, 0];
		const data = canvas.current.toDataURL({ multiplier: 3 });
		canvas.current.viewportTransform = transform;

		if (data) {
			const a = document.createElement('a');
			a.href = data;
			a.download = `${designName}-${Date.now()}.png`;
			a.click();
		}
	};

	
	const hiddenJoiners = joiners.slice(VISIBLE_AVATARS);

	return (
		<Header
			style={{
				position: 'sticky',
				width: '100%',
				zIndex: 10,
				background: 'linear-gradient(90deg, #00c4cc, #7d2ae8)',
			}}
		>
			<Flex
				sx={{
					justifyContent: 'space-between',
					alignItems: 'center',
				}}
			>
				<Box>
					<Link href='/'>
						<Button
							variant='text'
							startIcon={<ArrowBackIcon />}
							sx={{
								color: '#fff',
								textTransform: 'capitalize',
								fontWeight: 'bold',
							}}
						>
							Home
						</Button>
					</Link>
				</Box>

				<Flex
					sx={{
						alignItems: 'center',
						justifyContent: 'center',
						flexGrow: 1,
					}}
				>
					<TextField
						fullWidth
						variant='standard'
						type='text'
						size='small'
						InputProps={{
							disableUnderline: true,
						}}
						sx={{
							maxWidth: '300px',
							fontSize: '15px',
							textAlign: 'left',
							color: '#fff',
							'& input': {
								padding: '8px',
								textAlign: 'center',
								color: '#fff',
								border: 'none',
								borderRadius: '5px',
							},
							'& input:hover': {
								border: '1px solid #ccc',
							},
							'& input:focus': {
								border: '1px solid #f5f5f5',
							},
							'& .MuiInputBase-input': {
								overflow: 'hidden',
								textOverflow: 'ellipsis',
							},
						}}
						value={designName}
						onBlur={onSaveDesignName}
						onChange={onChangeDesignName}
						onKeyDown={(event) => {
							if (event.key === 'Enter') {
								event.target.blur();
							}
						}}
					/>
				</Flex>

				<Flex
					sx={{
						alignItems: 'center',
						columnGap: 25,
						justifyContent: 'flex-end',
					}}
				>
					<Flex sx={{ alignItems: 'center' }}>
						<AvatarGroup sx={{ zIndex: 999 }}>
							{joiners.slice(0, VISIBLE_AVATARS).map((el, index) => (
								<Tooltip key={index} title={el.name}>
									<Avatar
										sx={{
											width: 32,
											height: 32,
											cursor: 'pointer',
										}}
										key={el.name}
										alt={el.name}
										src={`http://localhost:4354/images/users/${el.image}`}
									/>
								</Tooltip>
							))}
							{hiddenJoiners.length > 0 && (
								<Tooltip
									title={
										<div>
											{hiddenJoiners.map((el, index) => {
												return (
													<div key={index}>
														{el.name}
													</div>
												);
											})}
										</div>
									}
								>
									<Avatar
										sx={{ width: 32, height: 32 }}
										sizes='small'
									>
										+{hiddenJoiners.length}
									</Avatar>
								</Tooltip>
							)}
						</AvatarGroup>

						<CustomDropdown
							toggle={
								<IconButton
									sx={{
										background: 'hsla(0,0%,100%,.07)',
										color: '#fff',
										transform: 'translateX(-8px)',
									}}
								>
									<AddIcon />
								</IconButton>
							}
							menu={<InvitationForm />}
						/>
					</Flex>

					<Flex
						sx={{ alignItems: 'center', justifyContent: 'center' }}
					>
						<IconButton
							onClick={downloadImage}
							size='large'
							sx={{
								color: '#fff',
								background: 'hsla(0,0%,100%,.07)',
							}}
						>
							<DownloadIcon />
						</IconButton>
					</Flex>

					<Box>
						<Avatar
							src={`http://localhost:4354/images/users/${currentUser.image}`}
						/>
					</Box>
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
		console.log(err);
		toast.error(
			err.response?.data?.message || 'Error updating Design name'
		);
	}
}

export default MyHeader;
