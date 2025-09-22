import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Settings } from "lucide-react";
import AdminPanel from "@/components/AdminPanel";

export default function AdminButton() {
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  return (
    <>
      {/* Admin button at bottom right corner - accessible to all users */}
      <div className="fixed bottom-2 right-2 z-50">
        <Button
          size="icon"
          variant="ghost"
          className="opacity-70 hover:opacity-100"
          onClick={() => setShowAdminPanel(true)}
          data-testid="button-admin-access"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Admin Panel */}
      <AdminPanel 
        open={showAdminPanel} 
        onClose={() => setShowAdminPanel(false)} 
      />
    </>
  );
}