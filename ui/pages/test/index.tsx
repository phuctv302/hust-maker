import React from 'react';
import Link from 'next/link';

interface TestProps {

}


const Test:React.FC<TestProps> = ({}) => {
	return (
		<div style={{display: 'flex', flexDirection: 'column'}}>
			<Link href='/projects'>Projects</Link>
			<Link href='/projects/folder'>Folder</Link>
		</div>
	)
}


export default Test;