export { fetchAuthData } from './fetchData';

export { updateTemplate, getTemplate, getTemplates, cloneTemplate, searchMyTemplates } from './template';
export {
	createTemplatePermission,
	updateTemplatePermission,
	getPermissionsInTemplate,
	getTemplatePermissionByToken,
	updateTemplatePermissionByToken,
	getTemplatePermission,
} from './template.permission';

export { getProducts, updateProduct, deleteProduct } from './product';

export { createDesignFromTemplate, createDesignFromProduct, searchMyDesigns } from './design';

export { getUsers, updateUser, updateMe, updateMyPassword, logout } from './user';
