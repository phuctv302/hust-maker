import { createSlice } from '@reduxjs/toolkit';
import { fabric } from 'fabric';

interface Action {
	actionType?: string,
	old: fabric.Object[];
	new: fabric.Object[];
}

interface HistoryState {
	past: Action[];
	future: Action[];
}

interface ActiveObjects {
	activeSelection?: fabric.ActiveSelection;
	objects: fabric.Object[] &
		fabric.Textbox[] &
		fabric.Path[] &
		fabric.Image[];
	group?: fabric.Group;
}
export type { ActiveObjects };

interface CanvasState {
	objectType: string;
	activeObjects: ActiveObjects;
	history: HistoryState;
}

const initialState: CanvasState = {
	objectType: null,
	activeObjects: null,
	history: {
		past: [],
		future: [],
	},
};

export const canvasSlice = createSlice({
	name: 'canvas',
	initialState,
	reducers: {
		setObjectType: (state, action) => {
			const { payload } = action;
			state.objectType = payload;
		},

		setActiveObjects: (state, action) => {
			const { payload } = action;
			state.activeObjects = payload;
		},

		removeActive: (state) => {
			state.activeObjects = null;
			state.objectType = null;
		},

		saveHistory: {
			reducer: (state, action) => {
				const { payload } = action;

				if (!payload.actionType) {
					payload.actionType = 'object';
				}

				state.history.past.push(payload);
				state.history.future = [];
			},
			prepare: (data: Action) => {
				return { payload: data };
			},
		},

		undo: {
			reducer: (state, action) => {
				const { callback } = action.payload;

				const present =
					state.history.past[state.history.past.length - 1];
				state.history.future.push(present);
				state.history.past.pop();

				callback(present);
			},
			prepare: (data) => {
				return { payload: data };
			},
		},
		redo: {
			reducer: (state, action) => {
				const { callback } = action.payload;

				const present =
					state.history.future[state.history.future.length - 1];
				state.history.past.push(present);
				state.history.future.pop();

				callback(present);
			},
			prepare: (data) => {
				return { payload: data };
			},
		},
	},
});

export const { setObjectType, setActiveObjects, removeActive, saveHistory, undo, redo } =
	canvasSlice.actions;


export default canvasSlice.reducer;
