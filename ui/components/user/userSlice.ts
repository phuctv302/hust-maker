import { createSlice } from '@reduxjs/toolkit';

interface AppState {
	currentUser: any;
}

const initialState: AppState = {
	currentUser: null,
};

export const userSlice = createSlice({
	name: 'user',
	initialState,
	reducers: {
		setCurrentUser: (state, action) => {
			const { payload } = action;
			state.currentUser = payload;
		},
	},
});

export const { setCurrentUser } = userSlice.actions;

export default userSlice.reducer;
