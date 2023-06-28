import { fabric } from "fabric";

class CanvasUtil {
	public canvas: fabric.Canvas;
	
	constructor(canvas: fabric.Canvas) {
		this.canvas = canvas;
	}

	public setPosition(obj: fabric.Object){
		obj.setCoords();
		const zoom = this.canvas.getZoom();
		const {scaleX, scaleY, width, height} = obj;
		const {left, top} = obj.getBoundingRect(false);
		const padLeft = ((width * scaleX * zoom) - width) / 2;
        const padTop = ((height * scaleY * zoom) - height) / 2;
        obj.left = left + padLeft;
        obj.top = top + padTop;
	}
}

class Handler {
	
}

export default CanvasUtil;