import React from 'react';
import { useAppSelector } from '../../store/hooks';


interface AdminRouteProps {
	children: React.ReactNode;
}


const AdminRoute:React.FC<AdminRouteProps> = ({children}) => {
	const currentUser = useAppSelector(state => state.user.currentUser);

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


export default AdminRoute;