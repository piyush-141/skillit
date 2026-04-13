import { Outlet, useLocation } from "react-router-dom";
import { BottomNav } from "./BottomNav";

export function AppShell() {
  const location = useLocation();
  const showBottomNav = !location.pathname.startsWith("/resume");

  return (
    <div className="mx-auto min-h-screen max-w-lg bg-background">
      <main className={showBottomNav ? "pb-20" : ""}>
        <Outlet />
      </main>
      {showBottomNav ? <BottomNav /> : null}
    </div>
  );
}
