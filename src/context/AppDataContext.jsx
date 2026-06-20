import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
import * as dataService from "../services/dataService";
import { rebuildFinancialState } from "../services/financialService";

const AppDataContext = createContext(null);
export function AppDataProvider({ children }) {
  const { currentUser } = useAuth();
  const [data, setData] = useState({ users: [], profiles: [], hourlyRates: [], workLogs: [], transactions: [], advanceAdjustments: [] });
  const [loading, setLoading] = useState(true);
  const refresh = async () => {
    setData(await dataService.getAllData());
    setLoading(false);
  };
  useEffect(() => { if (currentUser) refresh(); }, [currentUser]);
  const employeeId = currentUser?.role === "employee" ? currentUser.id : data.users.find((item) => item.role === "employee")?.id;
  const financial = useMemo(() => employeeId ? rebuildFinancialState(employeeId, data.workLogs, data.transactions) : null, [employeeId, data.workLogs, data.transactions]);
  const action = async (fn, success) => {
    try {
      const result = await fn();
      await refresh();
      if (success) toast.success(success);
      return result;
    } catch (error) {
      toast.error(error.message || "Action failed.");
      throw error;
    }
  };
  return <AppDataContext.Provider value={{ ...data, loading, refresh, employeeId, financial, action }}>{children}</AppDataContext.Provider>;
}
export const useAppData = () => useContext(AppDataContext);
