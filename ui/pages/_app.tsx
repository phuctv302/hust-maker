/**
 * @brief Just for global styling
 */

import { CookiesProvider } from 'react-cookie';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../node_modules/bootstrap/dist/css/bootstrap.min.css';

import './common.css';
import 'bootstrap/dist/css/bootstrap.css';

function MyApp({ Component, pageProps }) {
	return (
		<CookiesProvider>
			<Component {...pageProps} />
			<ToastContainer 
				position='top-center'
				autoClose={3000}
				closeOnClick
				pauseOnHover
				theme='colored'
			/>
		</CookiesProvider>
	);
}

export default MyApp;
