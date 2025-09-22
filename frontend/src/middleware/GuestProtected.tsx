import { Navigate } from "react-router-dom";

type Props = {
  children: React.ReactNode;
};

const GuestProtected = ({ children }: Props) => {
  const token = localStorage.getItem("token");

  if (token && token !== "null" && token !== "undefined") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default GuestProtected;
