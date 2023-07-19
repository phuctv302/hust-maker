import React, {useState} from 'react';
import { useCookies } from 'react-cookie';
import axios from 'axios';
import {toast} from 'react-toastify';
import { useRouter } from 'next/router';

import { Formik, Field, Form, FormikHelpers } from 'formik';

import { setAuthTokenCookie } from '../utils/cookie';

import styles from './LoginForm.module.css';
import { setCurrentUser } from './user/userSlice';
import { useAppDispatch } from '../store/hooks';

interface Values {
	email: string;
	password: string;
}

export default function LoginForm() {
	const router = useRouter();
	const dispatch = useAppDispatch();

	const handleFormSubmit = async ({email, password}) => {
		try {
		const response = await axios.post('http://127.0.0.1:4354/api/v1/users/login', {
			email,
			password,
		});

		if (response.data.status === 'success') {
			// Login successful, perform necessary actions (e.g., store token)
			// setCookie('jwt', response.data.token, {path: '/'});
			setAuthTokenCookie(response.data.token);
			dispatch(setCurrentUser(response.data.data.user));
			router.push('/'); // Redirect to dashboard or protected route
		} else {
			toast.error('Login fail');
		}
		} catch (error) {
			toast.error(error.response?.data?.message);
		}
	}

	return (
		<div className={styles.login_box + ' p-3'}>
			<h1 className='display-6 mb-3'>Login</h1>
			<Formik
				initialValues={{
					email: '',
					password: '',
				}}
				onSubmit={(
					values: Values,
					{ setSubmitting }: FormikHelpers<Values>
				) => {
					handleFormSubmit(values);
				}}
			>
				<Form>
					<div className='mb-3'>
						<Field
							className='form-control'
							id='email'
							name='email'
							placeholder='Email'
							aria-describedby='EmailHelper'
						/>
					</div>

					<div className='mb-3'>
						<Field
							className='form-control'
							id='password'
							name='password'
							placeholder='Password'
							type='password'
						/>
					</div>

					<button type='submit' className='btn btn-primary'>
						Login
					</button>
				</Form>
			</Formik>
		</div>
	);
}
