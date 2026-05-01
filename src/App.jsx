import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Home from "./pages/Home";
import Layout from "./Layout";
import Login from "./pages/auth/Login";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { checkAuth } from "./store/slices/userSlice.js";

function ProtectedRoute({ user, isLoading, children }) {
  if (isLoading) return null; // or a spinner

  if (!user) return <Navigate to="/login" replace />;

  return children;
}

function App() {
  const dispatch = useDispatch();

  const { user, isLoading } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);



  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute user={user} isLoading={isLoading}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Home />} />
      </Route>
    </Routes>
  );
}

export default App;
