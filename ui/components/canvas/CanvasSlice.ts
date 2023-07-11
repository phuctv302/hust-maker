import { createSlice, current } from "@reduxjs/toolkit";
import {fabric} from "fabric";

interface Action {
	old: fabric.Object[],
	new: fabric.Object[]
}

interface HistoryState {
	past: Array<Action>,
	future: Array<Action>,
}

interface CanvasState {
	objectType: string;
	activeObjects: fabric.Object[] & fabric.Textbox[],
	history: HistoryState
}

const initialState: CanvasState = {
	objectType: null,
	activeObjects: null,
	history: {
		past: [],
		future: []
	}
}

export const canvasSlice = createSlice({
	name: 'canvas',
	initialState,
	reducers: {
		setObjectType: (state, action) => {
			state.objectType = action.payload;
		},
		removeObjectType: (state) => {
			state.objectType = null;
		},

		setActiveObjects: (state, action) => {
			state.activeObjects = action.payload
		},

		saveHistory: (state, action) => {
			if (action.payload.old === 'active_objects'){
				const active = current(state.activeObjects);
				console.log(active);
				

				action.payload.old = active;
			}
			state.history.past.push(action.payload);
			state.history.future = [];
		},
		undo: (state, action) => {
			const present = state.history.past.pop();
			state.history.future.push(present);

			action.payload.callback(current(present));
		},
		redo: (state, action) => {
			const present = state.history.future.pop();
			state.history.past.push(present);

			action.payload.callback(current(present));
		}
	}
});

export const {setObjectType, removeObjectType, setActiveObjects, saveHistory, undo, redo} = canvasSlice.actions;

export default canvasSlice.reducer;