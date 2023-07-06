import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../../store/store";

interface CanvasState {
	objectType: string
}

const initialState: CanvasState = {
	objectType: null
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
		}
	}
});

export const {setObjectType, removeObjectType} = canvasSlice.actions;

export default canvasSlice.reducer;