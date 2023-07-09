import { createSlice } from "@reduxjs/toolkit";


interface CanvasState {
	objectType: string;
	activeObjects: fabric.Object[] & fabric.Textbox[]
}

const initialState: CanvasState = {
	objectType: null,
	activeObjects: null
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
		}
	}
});

export const {setObjectType, removeObjectType, setActiveObjects} = canvasSlice.actions;

export default canvasSlice.reducer;