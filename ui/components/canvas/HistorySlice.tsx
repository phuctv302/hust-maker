import { createSlice } from "@reduxjs/toolkit";

interface Action {
	old: fabric.Object[],
	new: fabric.Object[]
}

interface HistoryState {
	past: Array<Action>,
	future: Array<Action>,
}

const initialState: HistoryState = {
	past: [],
	future: [],
}

export const historySlice = createSlice({
	name: 'history',
	initialState,
	reducers: {
		saveHistory: (state, action) => {
			state.past.push(action.payload);
			state.future = [];
		},
		undo: (state, action) => {
			const present = state.past.pop();
			state.future.push(present);

			action.payload.callback(present);
		},
		redo: (state, action) => {
			const present = state.future.pop();
			state.past.push(present);

			action.payload.callback(present);
		}
	}
});

export const {saveHistory, undo, redo} = historySlice.actions;

export default historySlice.reducer;