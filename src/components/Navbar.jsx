import { useDispatch, useSelector } from "react-redux";
import { Button } from "../components/ui/button";
import { useState } from "react";
import { logout } from "../store/slices/userSlice";

import { createList, fetchLists } from "../store/slices/todoSlice";

export function Navbar() {
  const dispatch = useDispatch();
 
  const [listName, setListName] = useState("");
  const [listColor, setListColor] = useState("#3b82f6");




  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 fixed top-0 left-0 right-0 z-50">
      <div className="flex h-14 items-center px-6">
        <div className="flex flex-1 items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">ToDo App</h1>
          </div>


        </div>
      </div>
    </nav>
  );
}