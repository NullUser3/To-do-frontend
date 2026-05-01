import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { fetchLists, createList, updateList,setCurrentList, fetchListById, fetchTasksByList } from "../store/slices/todoSlice";
import { logout } from "@/store/slices/userSlice";
import { Pencil, Trash } from "lucide-react";

const Sidebar = () => {
  const dispatch = useDispatch();
  const { lists, tasks, loading, error } = useSelector((state) => state.todo);
  const { user } = useSelector((state) => state.user);
  const [selectedList, setSelectedList] = useState(null);

  // List Dialogs
  const [listDialogOpen, setListDialogOpen] = useState(false);
  const [editingList, setEditingList] = useState(null);
  const [listName, setListName] = useState("");
  const [listColor, setListColor] = useState("#3b82f6");
  const [listToDelete, setListToDelete] = useState(null);
  const [deleteListDialogOpen, setDeleteListDialogOpen] = useState(false);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);

  // List CRUD
  const openCreateListDialog = () => {
    setEditingList(null);
    setListName("");
    setListColor("#3b82f6");
    setListDialogOpen(true);
  };

  const openEditListDialog = (list) => {
    setEditingList(list);
    setListName(list.name);
    setListColor(list.color || "#3b82f6");
    setListDialogOpen(true);
  };

  const handleListSubmit = async (e) => {
    e.preventDefault();
    if (!listName.trim()) return;

    try {
      if (editingList) {
        await dispatch(
          updateList(editingList.id, { name: listName, color: listColor }),
        ).unwrap();
      } else {
        await dispatch(
          createList({
            name: listName,
            color: listColor,
            position: lists.length,
          }),
        ).unwrap();
      }
      setListDialogOpen(false);
      dispatch(fetchLists());
    } catch (error) {
      console.error("Failed to save list:", error);
    }
  };

  const openDeleteListDialog = (list, e) => {
    e.stopPropagation();
    setListToDelete(list);
    setDeleteListDialogOpen(true);
  };

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="h-full w-72 relative">
      {/* Lists Sidebar */}
      <div className="flex flex-col w-72 h-full fixed  border-r bg-accent/40 py-6 px-6 overflow-y-auto">
        <div className="flex flex-col gap-3 flex-1">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">My Lists</h2>
            <Dialog open={listDialogOpen} onOpenChange={setListDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" onClick={openCreateListDialog}>
                  + New
                </Button>
              </DialogTrigger>
              <DialogContent>
                <form onSubmit={handleListSubmit}>
                  <DialogHeader>
                    <DialogTitle>
                      {editingList ? "Edit List" : "Create New List"}
                    </DialogTitle>
                    <DialogDescription>
                      {editingList
                        ? "Update the list details below."
                        : "Enter a name and choose a color for your new list."}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="listName">List Name</Label>
                      <Input
                        id="listName"
                        placeholder="Enter list name"
                        value={listName}
                        onChange={(e) => setListName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="listColor">Color</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          id="listColor"
                          type="color"
                          value={listColor}
                          onChange={(e) => setListColor(e.target.value)}
                          className="h-10 w-20 cursor-pointer"
                        />
                        <span className="text-sm text-muted-foreground">
                          {listColor}
                        </span>
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setListDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingList ? "Update" : "Create"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {/* Lists */}
          <div className="space-y-2">
            
            {lists.map((list) => (
              <div
                key={list.id}
                onClick={() => {
                  setSelectedList(list);
                  dispatch(fetchListById(list.id));
                dispatch(fetchTasksByList(list.id));}
                }
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedList?.id === list.id
                    ? "bg-accent/80"
                    : "hover:bg-accent/60"
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: list.color || "#3b82f6" }}
                  />
                  <div className="min-w-0">
                    <p className="font-medium truncate">{list.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {list.taskCount || 0} tasks
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    className="cursor-pointer"
                    size="icon-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditListDialog(list);
                    }}
                  >
                    <Pencil   className="size-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="cursor-pointer"
                    size="icon-xs"
                    onClick={(e) => openDeleteListDialog(list, e)}
                  >
                    <Trash className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
            {lists.length === 0 && !loading && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No lists yet. Create one!
              </p>
            )}
          </div>
        </div>

        {/*  */}

        <div className="flex items-center gap-4">
          {/* Profile Dialog */}
          <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-medium">
                    {user?.user?.username?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <span className="text-sm">
                    {user?.user?.username || "User"}
                  </span>
                </div>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Profile</DialogTitle>
                <DialogDescription>Your account information.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-medium">
                    {user?.user?.username?.charAt(0).toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="font-medium text-lg">
                      {user?.user?.username || "User"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {user?.user?.email || "No email"}
                    </p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="destructive" onClick={handleLogout}>
                  Logout
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
