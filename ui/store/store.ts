import { configureStore, getDefaultMiddleware } from '@reduxjs/toolkit';

import canvasSliceReducer from '../components/canvas/CanvasSlice';

export const store = configureStore({
	reducer: {
		canvas: canvasSliceReducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: false
		}),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
