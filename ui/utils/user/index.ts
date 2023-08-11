import getConfig from 'next/config';

const { publicRuntimeConfig } = getConfig();

export const getImageUrl = (user: any) => {
	if (user.oauthProvider){
		return user.image;
	}

	return `${publicRuntimeConfig.IMAGE_CLOUD_PATH}/${user.image}`;
}