import { fetchAuthData } from "./fetchData";

export async function createDesignFromTemplate(
	id: string,
	data: any,
	onSuccess?: (data: any) => void,
	onError?: (error: any) => void
): Promise<Array<any>> {
	const url = `http://localhost:4354/api/v1/templates/${id}/designs`;
	return fetchAuthData(url, 'post', data, onSuccess, onError);
}