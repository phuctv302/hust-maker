import React from 'react';
import { useMeasure } from 'react-use';
import { Layout } from 'antd';
import { Avatar } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import ShapeLineIcon from '@mui/icons-material/ShapeLine'; // app logo
import CloudDoneIcon from '@mui/icons-material/CloudDone';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import { loadStripe } from '@stripe/stripe-js';
import { useParams } from 'react-router-dom';

import axios from 'axios';
import io from 'socket.io-client';

import SideBar from './components/layouts/SideBar';
import Canvas from './components/canvas/Canvas';
import FormDialog from './components/Dialog';
import VerticalTabs from './components/VerticalTabs';

import './Design.css';

const { Header, Content } = Layout;

// for undo, redo

// payment with stripe
const stripePromise = loadStripe(
	'pk_test_51JwyYkJ8FJNSI7ayLW0i2AeN1MCFPWcbnAmGrlYD4pXcAxNQhCv8cMoipLit6h6WWV4k9yImZmq9NyPqSEONLSXa00VUPxOQ2B'
);

export default function Home() {
	const { id } = useParams();
	const [design, setDesign] = React.useState(null);
	const [loading, setLoading] = React.useState(false);

	// Socket
	const socketRef = React.useRef();
	React.useEffect(() => {
		socketRef.current = io.connect('http://localhost:3001');

		return () => {
			socketRef.current.disconnect();
		};
	}, []);

	const sendMsgToServer = () => {
		socketRef?.current?.emit('sendDataClient', 'hello');
	};

	const [ref, { width, height }] = useMeasure();
	const canvasRef = React.useRef();

	const [selectedElement, setSelectedElement] = React.useState();

	// get current design
	React.useEffect(() => {
		const getDesign = async () => {
			setLoading(true);

			const res = await axios.get(
				`http://127.0.0.1:4354/api/v1/designs/${id}`
			);
			setDesign(res.data.data);

			setLoading(false);
		};
		getDesign();
	}, []);

	const [elements, setElements] = React.useState([]);
	React.useEffect(() => {
		if (!loading && design){
			setElements(design.elements);
		}
	}, [loading, design]);

	React.useEffect(() => {
		if (selectedElement && !Array.isArray(selectedElement)) {
			setElements([...elements, selectedElement]);
		}
		if (selectedElement && Array.isArray(selectedElement)) {
			setElements([...elements, ...selectedElement]);
		}
	}, [selectedElement]);

	React.useEffect(() => {
		socketRef.current.emit('edit-client', {
			id: id,
			elements: elements,
		});
	}, [elements]);

	return (
		<Layout>
			<Header
				className='site-header'
				style={{ minHeight: '50px', maxHeight: '50px' }}
			>
				<div
					className='header-section left'
					style={{ height: 'inherit' }}
				>
					<ShapeLineIcon
						color='primary'
						fontSize='large'
						className='logo'
					/>
					<div
						className='header-section'
						style={{ columnGap: '10px' }}
					>
						<UndoIcon
							className='header-button'
							style={{ color: '#fff' }}
							onClick={sendMsgToServer}
						/>
						<RedoIcon
							className='header-button'
							style={{ color: '#fff' }}
						/>
					</div>
					<CloudDoneIcon style={{ color: '#fff' }} />
				</div>
				<div style={{ color: '#fff' }}>
					{loading && !design ? '...': design?.name}
				</div>
				<div className='header-section right'>
					<FormDialog
						stripePromise={stripePromise}
						canvasRef={canvasRef}
						design={design}
					/>
					<Avatar
						size='default'
						icon={<UserOutlined />}
						style={{ backgroundColor: '#ccc' }}
					/>
				</div>
			</Header>

			{loading ? (
				<h4>Loading...</h4>
			) : (
				<Layout className='site-layout' style={{ marginLeft: 450 }}>
					<SideBar className='site-sidebar'>
						<VerticalTabs
							setSelectedElement={setSelectedElement}
							canvasWidth={width}
							canvasHeight={height}
						/>
					</SideBar>

					<Content
						ref={ref}
						className='site-content'
						style={{
							padding: '24px 16px 0',
							height: 'calc(100vh - 50px)',
							overflow: 'hidden',
							position: 'relative',
						}}
					>
						<Canvas
							elements={elements}
							ref={canvasRef}
							width={width || 100}
							height={height || 100}
							setElements={setElements}
							_product={design?.product || {}}
						/>
					</Content>
				</Layout>
			)}
		</Layout>
	);
}
