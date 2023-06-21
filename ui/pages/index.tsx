import React from 'react';
import FormDialog from '../components/dialog/FormDialog';

const Home: React.FC = () => {
	return (
		<>
			<div>This is Home page</div>
			<a href='/login' style={{display: 'block'}}>Login</a>
			<a href='/products' style={{display: 'block'}}>Products</a>
			<FormDialog />
		</>
	);
};

export default Home;
