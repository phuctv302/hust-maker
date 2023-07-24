import { fetchAuthData } from "./fetchData";

export async function getProducts(
	onSuccess?: (data: any) => void,
	onError?: (error: any) => void
): Promise<Array<any>> {
	const url = `http://localhost:4354/api/v1/products`;
	return fetchAuthData(url, 'get', null, onSuccess, onError);
}