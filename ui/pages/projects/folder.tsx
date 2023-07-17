import React from 'react';
import GeneralLayout from '../../layouts/general/GeneralLayout';
import Link from 'next/link';

interface FolderProps {

}


const Folder:React.FC<FolderProps> = ({}) => {
	return (
		<GeneralLayout>
			<>Folder</>
			<div style={{display: 'flex', flexDirection: 'column'}}>
			<Link href='/projects'>Projects</Link>
			<Link href='/projects/folder'>Folder</Link>
		</div>
		</GeneralLayout>
	)
}


export default Folder;