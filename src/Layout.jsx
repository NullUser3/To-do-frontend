import { Outlet } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import Sidebar from "./components/Sidebar";

function Layout() {
  return (
    <div className="flex h-dvh w-full">
      
      {/* Navbar / Sidebar here */}
      <Sidebar />

      {/* Pages render here */}
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;