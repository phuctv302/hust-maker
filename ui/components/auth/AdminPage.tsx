import React from 'react';
import { useAppSelector } from '../../store/hooks';


interface AdminPageProps {
	children: React.ReactNode;
}


const AdminPage:React.FC<AdminPageProps> = ({children}) => {
	const currentUser = useAppSelector(state => state.app.currentUser);

	if (!currentUser){
		return <>...</>
	}

	if (currentUser.role !== 'admin'){
		return <>This is admin page</>
	}

	return (
		<>{children}</>
	)
}


export default AdminPage;