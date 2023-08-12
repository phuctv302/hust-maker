import { fabric } from 'fabric';
import store from '@store/store';

import { handleRedo, handleUndo } from './handler';
import { redo, undo } from '@components/canvas/CanvasSlice';
import { ActiveSelection } from 'fabric/fabric-impl';

export function initCustomMethods(canvas: fabric.Canvas) {

	fabric.Canvas.prototype.resetPosition = function (callback) {
		const zoom = canvas.initZoom || 1;
		canvas.viewportTransform = [zoom, 0, 0, zoom, 0, 0];

		canvas.renderAll();
	};

	fabric.Canvas.prototype.myFindObjectsByAttr = function (attr: string, value: any): fabric.Object[] {
		return canvas.getObjects().filter((el) => el[attr] == value);
	};

	fabric.Canvas.prototype.myExportData = function (type: string) {
		const transform = canvas.viewportTransform.slice();
		const zoom = canvas.initZoom || 1;
		canvas.viewportTransform = [zoom, 0, 0, zoom, 0, 0];

		const excludes = canvas.myFindObjectsByAttr('superType', 'cursor');
		excludes.forEach((el) => (el.visible = false));

		let data;
		if (type === 'png') {
			data = canvas.toDataURL();
		}
		if (type === 'svg') {
			data = canvas.toSVG();
		}
		if (type === 'json') {
			data = canvas.toJSON();
		}
		canvas.viewportTransform = transform;

		excludes.forEach((el) => (el.visible = true));

		return data;
	};

	fabric.Canvas.prototype.removeSelectedObjects = function () {
		canvas.remove(...canvas.getActiveObjects());
		canvas.discardActiveObject();
		canvas.requestRenderAll();
	};

	fabric.Canvas.prototype.group = function () {
		const activeSelection = canvas.getActiveObject() as fabric.ActiveSelection;
		if (!activeSelection || activeSelection.type !== 'activeSelection') {
			return;
		}

		activeSelection.toGroup();
		canvas.requestRenderAll();
	};

	fabric.Canvas.prototype.ungroup = function () {
		const activeSelection = canvas.getActiveObject() as fabric.ActiveSelection;
		if (!activeSelection || activeSelection.type !== 'group') {
			return;
		}

		const group = activeSelection.toActiveSelection();
		if (group.id) {
			delete group.id;
		}
		canvas.requestRenderAll();
	};

	fabric.Canvas.prototype.undo = function () {
		store.dispatch(
			undo({
				callback: (present: any) => {
					handleUndo(present, canvas);
				},
			})
		);
	};

	fabric.Canvas.prototype.redo = function () {
		store.dispatch(
			redo({
				callback: (present: any) => {
					handleRedo(present, canvas);
				},
			})
		);
	};

	fabric.Canvas.prototype.selectAllObjects = function () {
		// Deselect any currently selected objects or active group
		canvas.discardActiveObject();

		// Get all objects on the canvas
		const allObjects = canvas.getObjects();

		// Set all objects as the active selection
		canvas.setActiveObject(new fabric.ActiveSelection(allObjects, { canvas }));

		// Request a render to update the canvas
		canvas.requestRenderAll();
	};

	fabric.Canvas.prototype.cloneObjects = function () {
		var activeObject = canvas.getActiveObject() as ActiveSelection;
		if (activeObject.type === 'activeSelection') {
			// it's an group, let's clone all the objects
			activeObject.getObjects().forEach(function (object) {
				object.clone(function (cloned) {
					const matrix = object.calcTransformMatrix();
					const { translateX: left, translateY: top } = fabric.util.qrDecompose(matrix);

					cloned.id = null;
					cloned.left = left + 30;
					cloned.top = top - 30;
					canvas.add(cloned);
				});
			});
		} else {
			// it's a single object, let's clone it
			activeObject.clone(function (cloned) {
				cloned.id = null;
				cloned.left += 30;
				cloned.top -= 30;
				canvas.add(cloned);
			});
		}

		canvas.requestRenderAll();
	};

	fabric.Canvas.prototype.download = function (name: string, type: string) {
		if (type === 'png') {
			const data = canvas.myExportData('png');
			const a = document.createElement('a') ;
			a.href = data;
			a.download = `${name}-${Date.now()}.png`;
			a.click();
		}

		if (type === 'svg') {
			// Export the canvas as SVG
			const svgData = canvas.myExportData('svg');

			// Create a download link for the SVG file
			const downloadLink = document.createElement('a');
			downloadLink.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgData)}`;
			downloadLink.download = `${name}-${Date.now()}.svg`;
			downloadLink.click();
		}

		if (type === 'json') {
			// Export the canvas as JSON
			const jsonData = JSON.stringify(canvas.myExportData('json'), null, 2);

			// Create a download link for the JSON file
			const downloadLink = document.createElement('a');
			downloadLink.href = `data:text/json;charset=utf-8,${encodeURIComponent(jsonData)}`;
			downloadLink.download = `${name}-${Date.now()}.json`;
			downloadLink.click();
		}
	};
}

interface CustomObject {
	id: string;
	superType: string;
	undo: boolean;
	removed: boolean;
	fontFamily: string,
}

interface CustomCanvas {
	initZoom: number;

	resetPosition: (callback?: () => void) => void;
	myFindObjectsByAttr: (attr: string, value: any) => fabric.Object[];
	myExportData: (type: string) => string;
	removeSelectedObjects: () => void;
	group: () => void;
	ungroup: () => void;
	undo: () => void;
	redo: () => void;
	selectAllObjects: () => void;
	cloneObjects: () => void;
	download: (name: string, type: string) => void;
}

declare module 'fabric' {
	namespace fabric {
		interface Object extends CustomObject {}
		interface Canvas extends CustomCanvas {}
	}
}
