import React, { useContext, RefObject } from 'react';
import { connect } from 'react-redux';
import { fabric } from 'fabric';

import { ButtonGroup, Button } from '@mui/material';

import { AppDispatch, RootState } from '../../store/store';
import { undo, redo } from '../canvas/CanvasSlice';
import FabricCanvasContext from '../canvas/CanvasContext';
import { SocketContext } from '../../pages/designs/[designId]';
import { Socket } from 'socket.io-client';
import { current } from '@reduxjs/toolkit';
import { useAppSelector } from '@store/hooks';

interface UndoRedoProps {
	canUndo: boolean;
	canRedo: boolean;
	onUndo: (canvas: fabric.Canvas, socket: Socket, design: any) => void;
	onRedo: (canvas: fabric.Canvas, socket: Socket, design: any) => void;
}

const UndoRedo: React.FC<UndoRedoProps> = ({
	canUndo,
	canRedo,
	onUndo,
	onRedo,
}) => {
	const canvas: RefObject<fabric.Canvas> = useContext(FabricCanvasContext);
	const design = useAppSelector(state => state.user.design);
	const socket: Socket = useContext(SocketContext);

	return (
		<ButtonGroup size='small'>
			<Button
				onClick={() => onUndo(canvas.current, socket, design)}
				disabled={!canUndo}
			>
				{' '}
				Undo{' '}
			</Button>
			<Button
				onClick={() => onRedo(canvas.current, socket, design)}
				disabled={!canRedo}
			>
				{' '}
				Redo{' '}
			</Button>
		</ButtonGroup>
	);
};

const mapStateToProps = (state: RootState) => {
	return {
		canUndo: state.canvas.history.past.length > 0,
		canRedo: state.canvas.history.future.length > 0,
	};
};

interface Action {
	actionType?: string;
	old: fabric.Object[];
	new: fabric.Object[];
}

const handleUndo = (
	present: Action,
	canvas: fabric.Canvas,
	socket: Socket,
	design: any
) => {
	const activeObject = canvas.getActiveObject();
	if (activeObject && activeObject.type === 'activeSelection'){
		canvas.discardActiveObject();
	}

	switch (present.actionType) {
		case 'layer':
			const preLayer = present.old;
			if (preLayer) {
				preLayer.forEach((layer) => {
					const curObj = canvas
						.getObjects()
						.find((el) => el.id === layer.id);
					if (curObj) {
						canvas.moveTo(curObj, layer.index);
					}
				});

				canvas.renderAll();

				canvas.fire('layer:updated', {
					target: preLayer,
					transform: {
						originals: null,
						target: preLayer,
					},
				});
			}

			break;
		case 'object':
			if (!present.old) {
				// remove new object added
				present.new.forEach((removedObj) => {
					const curObj = canvas
						.getObjects()
						.find((el) => el.id === removedObj.id);
					if (curObj) {
						curObj.undo = true;
						canvas.remove(curObj);
					}
				});
				canvas.renderAll();
			}

			if (present.old && present.new) {
				// rollback updated object
				present.old.forEach((oldObj) => {
					const curObj = canvas
						.getObjects()
						.find((el) => el.id === oldObj.id);
					if (curObj) {
						console.log('set: ', oldObj);
						curObj.set(oldObj);
					}
				});
				canvas.renderAll();

				// sync to other clients
				let zoom = canvas.getZoom();
				if (zoom > 1) {
					zoom = 1;
				}
				const transform = canvas.viewportTransform.slice();
				canvas.viewportTransform = [zoom, 0, 0, zoom, 0, 0];
				const thumbnail = canvas.toDataURL();
				canvas.viewportTransform = transform;
				socket.emit('edit-client', {
					id: design.id,
					cacheObjects: canvas.getObjects(),
					data: present.old,
					thumbnail: thumbnail,
				});
			}

			if (!present.new) {
				// add new object removed
				const newObjs = present.old.map((el) => {
					if(el.removed) delete el.removed;
					if(el.undo) delete el.undo;

					return el;
				});

				canvas.add(...newObjs);
				canvas.renderAll();

				// sync to other clients
				let zoom = canvas.getZoom();
				if (zoom > 1) {
					zoom = 1;
				}
				const transform = canvas.viewportTransform.slice();
				canvas.viewportTransform = [zoom, 0, 0, zoom, 0, 0];
				const thumbnail = canvas.toDataURL();
				canvas.viewportTransform = transform;
				socket.emit('edit-client', {
					id: design.id,
					cacheObjects: canvas.getObjects(),
					data: newObjs,
					thumbnail: thumbnail,
				});
			}
			break;

		default:
			break;
	}
};

const handleRedo = (
	present: Action,
	canvas: fabric.Canvas,
	socket: Socket,
	design: any
) => {

	// discard activeSelection to set the right position of object
	const activeSelection = canvas.getActiveObject();
	if (activeSelection && activeSelection.type === 'activeSelection'){
		canvas.discardActiveObject();
	}

	switch (present.actionType) {
		case 'layer':
			const newLayer = present.new;
			if (newLayer) {
				newLayer.forEach((layer) => {
					const curObj = canvas
						.getObjects()
						.find((el) => el.id === layer.id);
					if (curObj) {
						canvas.moveTo(curObj, layer.index);
					}
				});

				canvas.renderAll();

				canvas.fire('layer:updated', {
					target: newLayer,
					transform: {
						originals: null,
						target: newLayer,
					},
				});
			}

			break;

		case 'object':
			if (!present.old) {
				// add new object removed
				const newObjs = present.new.map((el) => {
					if (el.undo) delete el.undo;
					if (el.removed) delete el.removed;

					return el;
				});

				// TODO: move this to utils
				fabric.util.enlivenObjects(
					newObjs,
					function (objects: fabric.Object[]) {
						let origRenderOnAddRemove = canvas.renderOnAddRemove;
						canvas.renderOnAddRemove = false;

						objects.forEach(function (o) {
							canvas.add(o);
						});

						canvas.renderOnAddRemove = origRenderOnAddRemove;
						canvas.renderAll();
					},
					'fabric'
				);

				// sync to other clients
				let zoom = canvas.getZoom();
				if (zoom > 1) {
					zoom = 1;
				}
				const transform = canvas.viewportTransform.slice();
				canvas.viewportTransform = [zoom, 0, 0, zoom, 0, 0];
				const thumbnail = canvas.toDataURL();
				canvas.viewportTransform = transform;
				socket.emit('edit-client', {
					id: design.id,
					cacheObjects: canvas.getObjects(),
					data: newObjs,
					thumbnail: thumbnail,
				});
			}

			if (present.old && present.new) {
				// rollback updated object
				present.new.forEach((newObj) => {
					const curObj = canvas
						.getObjects()
						.find((el) => el.id === newObj.id);
					if (curObj) {
						curObj.set(newObj);
					}
				});
				canvas.renderAll();


				// sync to other clients
				let zoom = canvas.getZoom();
				if (zoom > 1) {
					zoom = 1;
				}
				const transform = canvas.viewportTransform.slice();
				canvas.viewportTransform = [zoom, 0, 0, zoom, 0, 0];
				const thumbnail = canvas.toDataURL();
				canvas.viewportTransform = transform;
				socket.emit('edit-client', {
					id: design.id,
					cacheObjects: canvas.getObjects(),
					data: present.new,
					thumbnail: thumbnail,
				});
			}

			if (!present.new) {
				// remove new object added
				const removedObjs = present.old.map((el) => {
					el.undo = true;
					return el;
				});
				canvas.remove(...removedObjs);
				canvas.renderAll();
			}
			break;

		default:
			break;
	}

};

const mapDispatchToProps = (dispatch: AppDispatch) => {
	return {
		onUndo: (canvas: fabric.Canvas, socket: Socket, design: any) =>
			dispatch(
				undo({
					callback: (present: Action) => {
						handleUndo(present, canvas, socket, design);
					},
				})
			),
		onRedo: (canvas: fabric.Canvas, socket: Socket, design: any) =>
			dispatch(
				redo({
					callback: (present: Action) => {
						handleRedo(present, canvas, socket, design);
					},
				})
			),
	};
};

export default connect(mapStateToProps, mapDispatchToProps)(UndoRedo);
