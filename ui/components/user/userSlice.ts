import { createSlice } from '@reduxjs/toolkit';

interface AppState {
	currentUser: any;
	designPermission: any;
	design: any
}

const initialState: AppState = {
	currentUser: null,
	designPermission: null,
	design: null
};

export const userSlice = createSlice({
	name: 'user',
	initialState,
	reducers: {
		setCurrentUser: (state, action) => {
			const { payload } = action;
			state.currentUser = payload;
		},
		setDesignPermission: (state, action) => {
			const { payload } = action;
			state.designPermission = payload;
		},
		setDesign: (state, action) => {
			const { payload } = action;
			state.design = payload;
		},
	},
});

export const { setCurrentUser, setDesignPermission, setDesign } = userSlice.actions;

export default userSlice.reducer;
