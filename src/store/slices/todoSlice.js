import { createSlice } from "@reduxjs/toolkit";
import { api } from "../../tools/axiosApi";

const TODO_SLICE_NAME = "todo";

const initialState = {
  lists: [],
  tasks: [],
  currentList: null,
  loading: false,
  error: null,
};

// ==================== LIST THUNKS ====================

export const fetchLists = () => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    const response = await api.get("list/getLists");
    dispatch(setLists(response.data));
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to fetch lists"));
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const createList = (listData) => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    const response = await api.post("list/createList", listData);
    dispatch(addList(response.data));
    return response.data;
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to create list"));
    throw error;
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const updateList = (id, listData) => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    const response = await api.put(`list/editList/${id}`, listData);
    dispatch(editList({ id, data: response.data }));
    return response.data;
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to update list"));
    throw error;
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const deleteList = (id) => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    await api.delete(`list/deleteList/${id}`);
    dispatch(removeList(id));
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to delete list"));
    throw error;
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const reorderLists = (reorderData) => async (dispatch) => {
  try {
    await api.put("list/reorderList", reorderData);
    dispatch(fetchLists());
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to reorder lists"));
    throw error;
  }
};

export const fetchListById = (id) => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    const response = await api.get(`list/getList/${id}`);
    dispatch(setCurrentList(response.data));
    return response.data;
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to fetch list"));
    throw error;
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

// ==================== TASK THUNKS ====================

export const fetchTasksByList = (listId) => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    const response = await api.post("task/getTasksFromList", { listId });
    dispatch(setTasks(response.data));
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to fetch tasks"));
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const fetchAllTasks = () => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    const response = await api.get("task/getAllTasks");
    dispatch(setTasks(response.data));
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to fetch all tasks"));
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const createTask = (taskData) => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    const response = await api.post("task/createTask", taskData);
    dispatch(addTask(response.data));
    return response.data;
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to create task"));
    throw error;
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const updateTask = (id, taskData) => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    const response = await api.put(`task/updateTask/${id}`, taskData);
    dispatch(editTask({ id, data: response.data }));
    return response.data;
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to update task"));
    throw error;
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const deleteTask = (id) => async (dispatch) => {
  dispatch(setLoading({ loading: true, error: null }));
  try {
    await api.delete(`task/deleteTask/${id}`);
    dispatch(removeTask(id));
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to delete task"));
    throw error;
  } finally {
    dispatch(setLoading({ loading: false }));
  }
};

export const toggleTaskCompletion = (id, isCompleted) => async (dispatch) => {
  try {
    const response = await api.put(`task/updateTask/${id}`, { isCompleted });
    dispatch(editTask({ id, data: response.data }));
    return response.data;
  } catch (error) {
    dispatch(setError(error.response?.data?.message || "Failed to update task status"));
    throw error;
  }
};

// ==================== SLICE ====================

const todoSlice = createSlice({
  name: TODO_SLICE_NAME,
  initialState,
  reducers: {
    setLists: (state, action) => {
      state.lists = action.payload;
    },
    addList: (state, action) => {
      state.lists.push(action.payload);
    },
    editList: (state, action) => {
      const index = state.lists.findIndex((list) => list.id === action.payload.id);
      if (index !== -1) {
        state.lists[index] = action.payload.data;
      }
    },
    removeList: (state, action) => {
      state.lists = state.lists.filter((list) => list.id !== action.payload);
    },
    setCurrentList: (state, action) => {
      state.currentList = action.payload;
    },
    setTasks: (state, action) => {
      state.tasks = action.payload;
    },
    addTask: (state, action) => {
      state.tasks.push(action.payload);
    },
    editTask: (state, action) => {
      const index = state.tasks.findIndex((task) => task.id === action.payload.id);
      if (index !== -1) {
        state.tasks[index] = action.payload.data;
      }
    },
    removeTask: (state, action) => {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload);
    },
    setLoading: (state, action) => {
      if (action.payload.loading !== undefined) {
        state.loading = action.payload.loading;
      }
      if (action.payload.error !== undefined) {
        state.error = action.payload.error;
      }
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setLists,
  addList,
  editList,
  removeList,
  setCurrentList,
  setTasks,
  addTask,
  editTask,
  removeTask,
  setLoading,
  setError,
  clearError,
} = todoSlice.actions;

export default todoSlice.reducer;