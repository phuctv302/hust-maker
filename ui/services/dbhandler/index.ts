export { fetchAuthData } from './fetchData';

export { updateTemplate, getTemplate, getTemplates, cloneTemplate } from './template';
export {
	createTemplatePermission,
	updateTemplatePermission,
	getPermissionsInTemplate,
	getTemplatePermissionByToken,
	updateTemplatePermissionByToken,
	getTemplatePermission,
} from './template.permission';

export { getProducts, updateProduct, deleteProduct } from './product';

export { createDesignFromTemplate, createDesignFromProduct } from './design';

export { getUsers, updateUser, updateMe, updateMyPassword } from './user';
