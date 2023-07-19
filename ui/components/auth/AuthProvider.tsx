import React, { useEffect, useState } from 'react';

const REDIRECT_KEY = 'LOG_NIN_REDIRECT';

export const AuthContext = React.createContext<
	| {
			auth: null;
			initializing: boolean;
			user: null;
			error: { message: string };
			setRedirect: (redirect: string) => void;
			getRedirect: () => string | null;
			clearRedirect: () => void;
	  }
	| undefined
>(undefined);

AuthContext.displayName = 'AuthContext';

function setRedirect(redirect: string) {
	window.sessionStorage.setItem(REDIRECT_KEY, redirect);
}

function getRedirect(): string | null {
	return window.sessionStorage.getItem(REDIRECT_KEY);
}

function clearRedirect() {
	return window.sessionStorage.removeItem(REDIRECT_KEY);
}

export function useAuth() {
	const auth = React.useContext(AuthContext);

	if (!auth) {
		throw new Error('useAuth must be used within AuthProvider');
	}

	return auth;
}

export function AuthProvider({ children }: { children: JSX.Element }) {
	const [user, setUser] = useState<User | null>(null);
	const [error, setError] = useState<{ message: string } | null>(null);
	const [initializing, setInitializing] = useState(true);

	/*
	  NOTICE: this is not production ready code!
	  just a quick demo of resolving the initial user
	*/
	useEffect(() => {
		auth.resolveUser(2000).onAuthStateChanged((user: User, error) => {
			if (user) {
				setUser(user);
				setError(null);
			} else {
				setUser(null);
				if (error) {
					setError(error);
				}
			}
			setInitializing(false);
		});
	}, []);

	const value = {
		user,
		error,
		auth,
		initializing,
		setRedirect,
		getRedirect,
		clearRedirect,
	};

	return (
		<AuthContext.Provider value={value}>{children}</AuthContext.Provider>
	);
}
