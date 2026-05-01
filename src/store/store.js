import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./slices/userSlice.js";
import todoSlice from "./slices/todoSlice.js";



export const store = configureStore({
    reducer:{
            user: userSlice,
            todo: todoSlice
    }
})