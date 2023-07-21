import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

interface ErrorProps {
	message?: string,
}


const Error:React.FC<ErrorProps> = ({message}) => {
	if (!message){
		message = 'Something went wrong';
	}
	
	return (
		<div>
			<div>{message}</div>
			<div>
				<Link href='/'><div>Back to home</div></Link>
			</div>
		</div>
	)
}

export function getServerSideProps({query}){
	const {message} = query;
	
	return {
		props: {
			message
		}
	}
}

export default Error;