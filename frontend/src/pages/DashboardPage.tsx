import DashboardLayout from "@/components/layout/DashboardLayout";
import { Outlet } from "react-router-dom";

const DashboardPage = () => {
  return (
    <DashboardLayout>
      <Outlet /> {/* This will render nested routes like PatientsPage */}
    </DashboardLayout>
  );
};

export default DashboardPage;