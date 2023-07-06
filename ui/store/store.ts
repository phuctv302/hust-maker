import {configureStore} from '@reduxjs/toolkit';

import canvasSliceReducer from '../components/canvas/CanvasSlice';

export const store = configureStore({
	reducer: {
		canvas: canvasSliceReducer
	}
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;