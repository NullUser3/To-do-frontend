import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  fetchLists,
  fetchTasksByList,
  deleteList,
  createTask,
  updateTask,
  deleteTask,
  toggleTaskCompletion,
  editTask,
  addTask,
  removeTask,
} from "../store/slices/todoSlice";
import { Trash } from "lucide-react";

const debounceMap = new Map();

const debounce = (key, fn, delay = 600) => {
  if (debounceMap.has(key)) {
    clearTimeout(debounceMap.get(key));
  }

  const timeout = setTimeout(() => {
    fn();
    debounceMap.delete(key);
  }, delay);

  debounceMap.set(key, timeout);
};

export default function Home() {
  const dispatch = useDispatch();
  const { lists, tasks, loading, error , currentList } = useSelector((state) => state.todo);
   const { user } = useSelector((state) => state.user);
  const [selectedList, setSelectedList] = useState(null);

  // List Dialogs

  const [deleteListDialogOpen, setDeleteListDialogOpen] = useState(false);
  const [listToDelete, setListToDelete] = useState(null);

  // Task Dialogs
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [deleteTaskDialogOpen, setDeleteTaskDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);



  useEffect(() => {
    dispatch(fetchLists());
  }, [dispatch]);

  useEffect(() => {
    if (selectedList) {
      dispatch(fetchTasksByList(selectedList.id));
    }
  }, [dispatch, selectedList]);

  // List CRUD
  
  const handleDeleteList = async () => {
    if (!listToDelete) return;
    try {
      await dispatch(deleteList(listToDelete.id)).unwrap();
      if (selectedList?.id === listToDelete.id) {
        setSelectedList(null);
      }
      setDeleteListDialogOpen(false);
      dispatch(fetchLists());
    } catch (error) {
      console.error("Failed to delete list:", error);
    }
  };



  // Task CRUD
  const updateTaskOptimistically = (task, changes) => {
  // 1. instant UI update (optimistic)
  dispatch(
    editTask({
      id: task.id,
      data: {
        ...task,
        ...changes,
      },
    })
  );

  // 2. debounced backend sync
  debounce(task.id, () => {
    dispatch(updateTask(task.id, changes));
  }, 600);
};

  const openCreateTaskDialog = () => {
    if (!selectedList) return;
    setEditingTask(null);
    setTaskTitle("");
    setTaskDescription("");
    setTaskDialogOpen(true);
  };

  const openEditTaskDialog = (task) => {
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDescription(task.description || "");
    setTaskDialogOpen(true);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim() || !selectedList) return;

    try {
      if (editingTask) {
        await dispatch(updateTask(editingTask.id, { title: taskTitle, description: taskDescription })).unwrap();
      } else {
        await dispatch(createTask({ title: taskTitle, description: taskDescription, listId: selectedList.id })).unwrap();
      }
      setTaskDialogOpen(false);
      dispatch(fetchTasksByList(selectedList.id));
    } catch (error) {
      console.error("Failed to save task:", error);
    }
  };

  const openDeleteTaskDialog = (task, e) => {
    e.stopPropagation();
    setTaskToDelete(task);
    setDeleteTaskDialogOpen(true);
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await dispatch(deleteTask(taskToDelete.id)).unwrap();
      setDeleteTaskDialogOpen(false);
      if (selectedList) {
        dispatch(fetchTasksByList(selectedList.id));
      }
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  const handleToggleTask = async (task, e) => {
    e.stopPropagation();
    try {
      await dispatch(toggleTaskCompletion(task.id, !task.isCompleted)).unwrap();
      if (selectedList) {
        dispatch(fetchTasksByList(selectedList.id));
      }
    } catch (error) {
      console.error("Failed to toggle task:", error);
    }
  };

  return (
    <div className="h-dvh relative bg-background">
      {loading && (
  <div className="absolute top-4 right-4 z-50">
    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-background shadow-md">
      <svg
        className="w-5 h-5 animate-spin text-muted-foreground"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M21 12a9 9 0 1 1-3.5-7.1"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  </div>
)}
      <div className="flex flex-col h-full">
        <h1 className="text-4xl text-foreground font-bold m-6 mb-12">{currentList?.name || "Sticky Wall"}</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-6">
  {tasks.map((task) => (
    <div
      key={task.id}
      className={`relative  p-6 border flex flex-col gap-3 bg-task/25 shadow-sm transition ${
        task.isCompleted ? "opacity-60" : ""
      }`}
    >
      {/* TITLE (OPTIMISTIC INLINE EDIT) */}
      <input
        value={task.title}
        onChange={(e) =>
          updateTaskOptimistically(task, {
            title: e.target.value,
          })
        }
        className={`w-full text-xl font-semibold bg-transparent outline-none ${
          task.isCompleted ? "line-through text-muted-foreground" : ""
        }`}
        placeholder="Task title..."
      />

      {/* DESCRIPTION (OPTIMISTIC INLINE EDIT) */}
      <textarea
        value={task.description || ""}
        onChange={(e) =>
          updateTaskOptimistically(task, {
            description: e.target.value,
          })
        }
        className="w-full mt-2 text-sm bg-transparent outline-none resize-none h-[170px]"
        placeholder="Add description..."
      />

      {/* FOOTER */}
      <div className="flex items-center justify-between mt-4">
        {/* TOGGLE COMPLETE (OPTIMISTIC) */}
        <input
          type="checkbox"
          checked={task.isCompleted || false}
          onChange={() =>
            updateTaskOptimistically(task, {
              isCompleted: !task.isCompleted,
            })
          }
          className="h-4 w-4 cursor-pointer"
        />

        {/* DELETE */}
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={() => dispatch(deleteTask(task.id))}
        >
          <Trash className="size-4" />
        </Button>
      </div>
    </div>
  ))}

  {/* 🟡 OPTIMISTIC NEW TASK STICKER */}
  <div
    className="p-4 border bg-white shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-center items-center text-muted-foreground"
    onClick={() => {
      if (!currentList?.id) return;

      const tempId = crypto.randomUUID();

      const optimisticTask = {
        id: tempId,
        title: "New Task",
        description: "",
        isCompleted: false,
        listId: currentList.id,
        _optimistic: true,
      };

      // 1. instant UI update
      dispatch(addTask(optimisticTask));

      // 2. debounced backend sync
      debounce(tempId, async () => {
        try {
          const created = await dispatch(
            createTask({
              title: "New Task",
              description: "",
              listId: currentList.id,
            })
          ).unwrap();

          // 3. replace optimistic task
          dispatch(
  editTask({
    id: tempId,
    data: created,
  })
);
        } catch (err) {
          dispatch(removeTask(tempId));
        }
      }, 300);
    }}
  >
    <div className="text-3xl">＋</div>
    <p className="mt-2 text-sm">Add new task</p>
  </div>
</div>
      </div>

      {/* Delete List Dialog */}
      <Dialog open={deleteListDialogOpen} onOpenChange={setDeleteListDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete List</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{listToDelete?.name}"? This will also delete all tasks in this list.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteListDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteList}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Task Dialog */}
      <Dialog open={deleteTaskDialogOpen} onOpenChange={setDeleteTaskDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Task</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{taskToDelete?.title}"?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteTaskDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteTask}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Error Display */}
      {error && (
        <div className="fixed bottom-4 right-4 p-3 bg-destructive/10 text-destructive rounded-lg">
          {error}
        </div>
      )}
    </div>
  );
}