import { configureStore, getDefaultMiddleware } from '@reduxjs/toolkit';

import canvasSliceReducer from '../components/canvas/CanvasSlice';
import CursorSliceReducer from '../components/canvas/CursorSlice';
import userSliceReducer from '../components/user/userSlice';

export const store = configureStore({
	reducer: {
		canvas: canvasSliceReducer,
		cursor: CursorSliceReducer,
		user: userSliceReducer
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: false
		}),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
