import axios from 'axios';
import { getAuthTokenFromCookie } from 'utils/cookie';
import { fetchAuthData } from './fetchData';

export async function updateTemplate(
	id: string,
	data: any,
	onSuccess?: (data: any) => void,
	onError?: (err: any) => void
) {
	try {
		const token = getAuthTokenFromCookie();

		const url = `http://localhost:4354/api/v1/templates/${id}`;
		const res = await axios.patch(url, data, {
			headers: {
				Authorization: `Bearer ${token}`,
			},
		});
		console.log(res);

		if (res.data.status === 'success') {
			onSuccess && onSuccess(res.data);

			return res.data.data;
		}

		return null;
	} catch (err) {
		console.error(err);
		onError && onError(err);
	}
}

export async function getTemplate(id: string, onSuccess?: (data: any) => void, onError?: (error: any) => void) {
	const url = `http://localhost:4354/api/v1/templates/${id}`;
	return fetchAuthData(url, 'get', null, onSuccess, onError);
}

export async function getTemplates(
	page?: number,
	limit?: number,
	onSuccess?: (data: any) => void,
	onError?: (error: any) => void
): Promise<Array<any>> {
	const url = `http://localhost:4354/api/v1/templates?page=${page}&limit=${limit}`;
	return fetchAuthData(url, 'get', null, onSuccess, onError);
}

export async function cloneTemplate(id: string, onSuccess?: (data: any) => void, onError?: (error: any) => void) {
	const url = `http://localhost:4354/api/v1/templates/${id}/clone`;
	return fetchAuthData(url, 'post', null, onSuccess, onError);
}

export async function searchMyTemplates(
	query: string,
	onSuccess?: (data: any) => void,
	onError?: (error: any) => void
) {
	const url = `http://localhost:4354/api/v1/templates/mines/search`;
	return fetchAuthData(url, 'get', { q: query }, onSuccess, onError);
}
