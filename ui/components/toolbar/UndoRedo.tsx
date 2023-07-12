import React, {useContext, RefObject} from 'react';
import {connect} from 'react-redux';
import { fabric } from 'fabric';

import { ButtonGroup, Button } from '@mui/material';

import { AppDispatch, RootState } from '../../store/store';
import { undo, redo } from '../canvas/CanvasSlice';
import FabricCanvasContext from '../canvas/CanvasContext';
import DesignContext from '../../pages/designs/DesignContext';
import { SocketContext } from '../../pages/designs/[designId]';
import { Socket } from 'socket.io-client';

interface UndoRedoProps {
	canUndo: boolean,
	canRedo: boolean,
	onUndo: (canvas: fabric.Canvas, socket: Socket, design: any) => void,
	onRedo: (canvas: fabric.Canvas, socket: Socket, design: any) => void,
}

const UndoRedo: React.FC<UndoRedoProps> = ({canUndo, canRedo, onUndo, onRedo}) => {
	const canvas: RefObject<fabric.Canvas> =  useContext(FabricCanvasContext);
	const design = useContext(DesignContext);
	const socket: Socket = useContext(SocketContext);

	return (
		<ButtonGroup size='small'>

			<Button onClick={() => onUndo(canvas.current, socket, design)} disabled={!canUndo}> Undo </Button>
			<Button onClick={() => onRedo(canvas.current, socket, design)} disabled={!canRedo}> Redo </Button>
		</ButtonGroup>
	);
};

const mapStateToProps = (state: RootState) => {
	return {
		canUndo: state.canvas.history.past.length > 0,
		canRedo: state.canvas.history.future.length > 0
	}
}

interface Action {
	old: fabric.Object[];
	new: fabric.Object[];
}

const handleUndo = (present: Action, canvas: fabric.Canvas, socket: Socket, design: any) => {

	if (!present.old){
		// remove new object added
		const removedObj = present.new.map(el => {
			el.undo = true;
			return el;
		});
		canvas.remove(...removedObj);
		canvas.renderAll();
	}

	if (present.old && present.new){
		// rollback updated object
		present.old.forEach(oldObj => {
			const curObj = canvas.getObjects().find(el => el.id === oldObj.id);
			if (curObj){
				console.log('set: ', oldObj);
				curObj.set(oldObj);
			}
		});
		canvas.renderAll();

		socket.emit('edit-client', {
			id: design.id,
			cacheObjects: canvas.getObjects(),
			data: present.old,
			thumbnail: canvas.toDataURL({withoutTransform: true})
		});
	}

	if (!present.new){
		// add new object removed
		const newObjs = present.old.map(el => {
			delete el.removed;
			delete el.undo;

			return el;
		});

		canvas.add(...newObjs);
		canvas.renderAll();

		socket.emit('edit-client', {
			id: design.id,
			cacheObjects: canvas.getObjects(),
			data: newObjs,
			thumbnail: canvas.toDataURL({withoutTransform: true})
		});
	}
}

const handleRedo = (present: Action, canvas: fabric.Canvas, socket: Socket, design: any) => {
	if (!present.old){
		// add new object removed
		const newObjs = present.new.map(el => {
			delete el.undo;
			delete el.removed;

			return el;
		})
		canvas.add(...newObjs);
		canvas.renderAll();

		socket.emit('edit-client', {
			id: design.id,
			cacheObjects: canvas.getObjects(),
			data: newObjs,
			thumbnail: canvas.toDataURL({withoutTransform: true})
		});
	}

	if (present.old && present.new){
		// rollback updated object
		present.new.forEach(newObj => {
			const curObj = canvas.getObjects().find(el => el.id === newObj.id);
			if (curObj){
				curObj.set(newObj);
			}
		});
		canvas.renderAll();

		socket.emit('edit-client', {
			id: design.id,
			cacheObjects: canvas.getObjects(),
			data: present.new,
			thumbnail: canvas.toDataURL({withoutTransform: true})
		});
	}

	if (!present.new){
		// remove new object added
		const removedObjs = present.old.map(el => {
			el.undo = true;
			return el;
		});
		canvas.remove(...removedObjs);
		canvas.renderAll();
	}
}

const mapDispatchToProps = (dispatch: AppDispatch) => {
	return {
		onUndo: (canvas: fabric.Canvas, socket: Socket, design: any) => dispatch(undo({callback: (present: Action) => {
			handleUndo(present, canvas, socket, design);
		}})),
		onRedo: (canvas: fabric.Canvas, socket: Socket, design: any) => dispatch(redo({callback: (present: Action) => {
			handleRedo(present, canvas, socket, design);
		}})),
	}
}

export default connect(mapStateToProps, mapDispatchToProps)(UndoRedo);
