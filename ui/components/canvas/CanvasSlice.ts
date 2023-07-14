import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fabric } from 'fabric';
import { RootState } from '../../store/store';

interface Action {
	actionType?: string;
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

export const undo = createAsyncThunk(
	'canvas/undo',
	async (data: any, { getState }) => {
		const state = getState() as RootState;
		const present =
			state.canvas.history.past[state.canvas.history.past.length - 1];
		// state.history.future.push(present);
		// state.canvas.history.past.pop();

		// Pass the present state value to the callback
		data.callback(present);

		return present;
	}
);

export const redo = createAsyncThunk(
	'canvas/redo',
	async (data: any, { getState }) => {
		const state = getState() as RootState;
		const present =
			state.canvas.history.future[state.canvas.history.future.length - 1];
		// state.canvas.history.past.push(present);
		// state.canvas.history.future.pop();

		// Pass the present state value to the callback
		data.callback(present);

		return present;
	}
);

export const saveHistory = createAsyncThunk(
	'canvas/saveHistory',
	async (data: any, { getState }) => {
		if (!data.actionType) {
			data.actionType = 'object';
		}

		return data;
	}
);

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

		// saveHistory: {
		// 	reducer: (state, action) => {
		// 		const { payload } = action;

		// 		if (!payload.actionType) {
		// 			payload.actionType = 'object';
		// 		}

		// 		state.history.past.push(payload);
		// 		state.history.future = [];
		// 	},
		// 	prepare: (data: Action) => {
		// 		return { payload: data };
		// 	},
		// },

		// undo: {
		// 	reducer: (state, action) => {
		// 		const { callback } = action.payload;

		// 		const present =
		// 			state.history.past[state.history.past.length - 1];
		// 		state.history.future.push(present);
		// 		state.history.past.pop();

		// 		callback(present);
		// 	},
		// 	prepare: (data) => {
		// 		return { payload: data };
		// 	},
		// },
		// redo: {
		// 	reducer: (state, action) => {
		// 		const { callback } = action.payload;

		// 		const present =
		// 			state.history.future[state.history.future.length - 1];
		// 		state.history.past.push(present);
		// 		state.history.future.pop();

		// 		callback(present);
		// 	},
		// 	prepare: (data) => {
		// 		return { payload: data };
		// 	},
		// },
	},
	// MYNOTE: all the side effect mutation of state should be put here
	extraReducers: (builder) => {
		builder
			.addCase(undo.fulfilled, (state, action) => {
				state.history.past.pop();
				state.history.future.push(action.payload);
			})
			.addCase(redo.fulfilled, (state, action) => {
				state.history.future.pop();
				state.history.past.push(action.payload);
			})
			.addCase(saveHistory.fulfilled, (state, action) => {
				state.history.past.push(action.payload);
				state.history.future = [];
			});
	},
});

export const { setObjectType, setActiveObjects, removeActive } =
	canvasSlice.actions;

export default canvasSlice.reducer;
