import React from 'react';
import { useAppSelector } from '../../store/hooks';


interface ProtectedDesignPageProps {
	children: React.ReactNode;
}


const ProtectedDesignPage:React.FC<ProtectedDesignPageProps> = ({children}) => {
	const currentUser = useAppSelector(state => state.user.currentUser);
	const designPermission = useAppSelector(state => state.user.designPermission);
	const design = useAppSelector(state => state.user.design);

	if (!currentUser){
		return <>Loading user data</>
	}

	if (!design){
		return <>Loading design</>
	}

	// if (!designPermission && currentUser.id != design.user.id) {
	// 	return <>....</>
	// }

	// if (currentUser.id == designPermission.user){

	// }

	// if (designPermission && designPermission.status === 'pending'){
	// 	return <>No authorization</>
	// }

	return (
		<>{children}</>
	)
}

// async function getPermission()


export default ProtectedDesignPage;