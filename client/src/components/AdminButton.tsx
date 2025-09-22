import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Settings } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import AdminPanel from "@/components/AdminPanel";

export default function AdminButton() {
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [password, setPassword] = useState("");

  const handlePasswordSubmit = () => {
    if (password === "9980") {
      setShowPasswordDialog(false);
      setShowAdminPanel(true);
      setPassword("");
    } else {
      alert("Invalid password");
      setPassword("");
    }
  };

  return (
    <>
      {/* Admin button at bottom right corner */}
      <div className="fixed bottom-2 right-2 z-50">
        <Button
          size="icon"
          variant="ghost"
          className="opacity-70 hover:opacity-100"
          onClick={() => setShowPasswordDialog(true)}
          data-testid="button-admin-access"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Password Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Admin Access</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handlePasswordSubmit()}
              data-testid="input-admin-password"
            />
            <div className="flex gap-2">
              <Button 
                onClick={handlePasswordSubmit}
                data-testid="button-admin-login"
              >
                Access
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowPasswordDialog(false);
                  setPassword("");
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Admin Panel */}
      <AdminPanel 
        open={showAdminPanel} 
        onClose={() => setShowAdminPanel(false)} 
      />
    </>
  );
}