export { fetchAuthData } from './fetchData';

export {
	updateTemplate,
	getTemplate,
	getTemplates,
	cloneTemplate,
	searchMyTemplates,
	deleteTemplate,
} from './template';
export {
	createTemplatePermission,
	updateTemplatePermission,
	getPermissionsInTemplate,
	getTemplatePermissionByToken,
	updateTemplatePermissionByToken,
	getTemplatePermission,
} from './template.permission';

export { getProducts, updateProduct, deleteProduct, getAllProducts } from './product';

export {
	createDesignFromTemplate,
	createDesignFromProduct,
	searchMyDesigns,
	getAllDesigns,
	updateDesign,
	deleteDesign,
} from './design';

export { getUsers, updateUser, updateMe, updateMyPassword, logout, login, signup } from './user';

export { deleteImageAsset, createImageAsset, updateImageAsset, getMyImageAssets } from './image.asset';
