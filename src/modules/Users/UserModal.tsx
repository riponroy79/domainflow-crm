import React from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, Group } from "@/types";

interface UserModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: Partial<User> | null;
  setUser: (u: Partial<User>) => void;
  onSave: () => void;
  groups: Group[];
}

export function UserModal({
  isOpen,
  onOpenChange,
  user,
  setUser,
  onSave,
  groups,
}: UserModalProps) {
  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {user.id ? "Edit User Account" : "Invite New User"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Full Name</Label>
            <Input
              value={user.name || ""}
              onChange={(e) => setUser({ ...user, name: e.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label>Email Address</Label>
            <Input
              value={user.email || ""}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label>Password {user.id ? "(Leave blank to keep current)" : ""}</Label>
            <Input
              type="password"
              placeholder={user.id ? "Leave blank to keep current" : "Enter password"}
              value={user.password || ""}
              onChange={(e) => setUser({ ...user, password: e.target.value })}
            />
          </div>
          <div className="grid gap-2">
            <Label>Role</Label>
            <Select
              value={user.role || "User"}
              onValueChange={(v) => setUser({ ...user, role: v as any })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Super Admin">Super Admin</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
                <SelectItem value="Manager">Manager</SelectItem>
                <SelectItem value="User">User</SelectItem>
                <SelectItem value="Viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Assign Custom Role</Label>
            <Select
              value={user.groupId || ""}
              onValueChange={(v) => setUser({ ...user, groupId: v })}
            >
              <SelectTrigger>
                <SelectValue>
                  {user.groupId && user.groupId !== "None"
                    ? groups.find((g) => g.id === user.groupId)?.name
                    : "Select custom role..."}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="None">None</SelectItem>
                {groups.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button className="bg-indigo-600" onClick={onSave}>
            Save User
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
