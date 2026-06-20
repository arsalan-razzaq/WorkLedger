import { storageService } from "./storageService";

export async function login(email, password) {
  const users = storageService.read("employee_system_users", []);
  const user = users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
  if (!user) throw new Error("Invalid email or password.");
  if (!user.isActive) throw new Error("This account is inactive.");
  const session = { id: user.id, name: user.name, email: user.email, role: user.role };
  storageService.write("employee_system_current_user", session);
  return session;
}
export async function logout() {
  storageService.remove("employee_system_current_user");
}
export async function getCurrentUser() {
  return storageService.read("employee_system_current_user", null);
}
