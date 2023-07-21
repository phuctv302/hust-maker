import React from 'react';
import { useAppSelector } from '../../store/hooks';


interface ProtectedDesignPageProps {
	children: React.ReactNode;
}


const ProtectedDesignPage:React.FC<ProtectedDesignPageProps> = ({children}) => {
	const currentUser = useAppSelector(state => state.app.currentUser);
	const design = useAppSelector(state => state.app.design);

	if (!currentUser){
		return <>Loading user data</>
	}

	if (!design){
		return <>Loading design</>
	}


	return (
		<>{children}</>
	)
}


export default ProtectedDesignPage;