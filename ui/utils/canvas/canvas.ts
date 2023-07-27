import { fabric } from 'fabric';

export function initCustomMethods(canvas: fabric.Canvas) {
	fabric.Canvas.prototype.myFindObjectsByAttr = function (attr: string, value: any) {
		return canvas.getObjects().filter((el) => el[attr] == value);
	};

	fabric.Canvas.prototype.myExportData = function (type: string) {
		let zoom = canvas.getZoom();
		if (zoom > 1) {
			zoom = 1;
		}
		const transform = canvas.viewportTransform.slice();
		canvas.viewportTransform = [zoom, 0, 0, zoom, 0, 0];

		const excludes = canvas.myFindObjectsByAttr('superType', 'cursor');
		excludes.forEach(el => el.visible = false);

		let data;
		if (type === 'png'){
			data = canvas.toDataURL();
		}
		if (type === 'svg'){
			data = canvas.toSVG();
		}
		if (type === 'json'){
			data = canvas.toJSON();
		}
		canvas.viewportTransform = transform;

		excludes.forEach(el => el.visible = true);

		return data;
	};
}
