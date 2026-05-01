import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../../tools/axiosApi";

export const loginUser = createAsyncThunk(
    "user/loginUser",
    async (data, { rejectWithValue }) => {
        try {
            const response = await api.post("login", data);

            console.log("Login successful:", response.data);
            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);

export const registerUser = createAsyncThunk(
    "user/registerUser",
    async (data, { rejectWithValue }) => {
        try {
            const response = await api.post("register", data);

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    }
);


export const checkAuth = createAsyncThunk(
    "user/checkAuth",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get("auth-user");
            console.log("Auth check successful:", response.data);
            return response.data;
        } catch (error) {
            console.error("Auth check failed:", error.response?.data || error.message);
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    });


    export const logout = createAsyncThunk(
    "user/logout",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.post("logout");
            console.log("Logout successful:", response.data);
            return response.data;
        } catch (error) {
            console.error("Logout failed:", error.response?.data || error.message);
            return rejectWithValue(
                error.response?.data || error.message
            );
        }
    });

const userSlice = createSlice({
    name: "user",
    initialState: {
        user: null,
        isLoading: true,
        error: null
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(registerUser.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            }).addCase(checkAuth.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(checkAuth.fulfilled, (state, action) => {
                state.isLoading = false;
                state.user = action.payload;
            })
            .addCase(checkAuth.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            }).addCase(logout.fulfilled, (state) => {
                state.user = null;
                state.error = null;
            })
            .addCase(logout.rejected, (state, action) => {
                state.error = action.payload;
            }); 
    }
});
export default userSlice.reducer;
