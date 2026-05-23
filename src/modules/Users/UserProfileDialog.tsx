import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { User, Group } from "@/types";
import { User as UserIcon, Mail, Shield, CheckCircle2 } from "lucide-react";

interface UserProfileDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  groups: Group[];
  profileForm?: { name: string; password?: string; confirmPassword?: string; avatar?: string };
  setProfileForm?: React.Dispatch<React.SetStateAction<any>>;
  onSave?: () => void;
}

export function UserProfileDialog({
  isOpen,
  onOpenChange,
  user,
  groups,
  profileForm,
  setProfileForm,
  onSave
}: UserProfileDialogProps) {
  const [isEditing, setIsEditing] = useState(false);

  // When dialog opens/closes, reset editing state
  React.useEffect(() => {
    if (isOpen) setIsEditing(false);
  }, [isOpen]);

  if (!user) return null;

  const userGroup = groups.find(g => g.id === user.groupId);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>User Profile</DialogTitle>
          <DialogDescription>
            {isEditing ? "Edit your personal information" : "Security credentials and personal information"}
          </DialogDescription>
        </DialogHeader>
        {!isEditing ? (
          <div className="space-y-6 py-6">
            <div className="flex items-center gap-5 p-5 bg-gradient-to-br from-indigo-50 to-white rounded-2xl border border-indigo-100 shadow-sm">
              <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex items-center justify-center text-2xl font-black text-white shadow-lg overflow-hidden border-2 border-white">
                {user.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user.name?.[0] || "?"
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{user.name}</h3>
                <p className="text-sm font-medium text-slate-500 mb-2">{user.email}</p>
                <div className="flex gap-2">
                  <Badge className="bg-indigo-600 border-none">{user.role}</Badge>
                  <Badge variant="outline" className="border-indigo-200 text-indigo-700">{user.status}</Badge>
                </div>
              </div>
            </div>

            <div className="space-y-4">
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                     <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Permission Group</Label>
                     <p className="font-bold text-slate-700 flex items-center gap-2">
                        <Shield size={14} className="text-indigo-600" />
                        {userGroup?.name || "Standard Pool"}
                     </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                     <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1 block">Two-Factor Auth</Label>
                     <p className="font-bold text-emerald-600 flex items-center gap-2">
                        <CheckCircle2 size={14} />
                        Verified
                     </p>
                  </div>
               </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Account Access</Label>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-600 w-3/4 rounded-full" />
              </div>
              <p className="text-[10px] text-right font-bold text-slate-400">75% Usage Threshold</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="grid gap-2">
              <Label>Name</Label>
              <Input
                value={profileForm?.name || ""}
                onChange={(e) => setProfileForm?.({ ...profileForm, name: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label>Avatar URL (Optional)</Label>
              <Input
                value={profileForm?.avatar || ""}
                onChange={(e) => setProfileForm?.({ ...profileForm, avatar: e.target.value })}
                placeholder="https://example.com/avatar.png"
              />
            </div>
            <div className="grid gap-2">
              <Label>New Password (Optional)</Label>
              <Input
                type="password"
                value={profileForm?.password || ""}
                onChange={(e) => setProfileForm?.({ ...profileForm, password: e.target.value })}
                placeholder="Leave blank to keep current"
              />
            </div>
            {profileForm?.password && (
              <div className="grid gap-2">
                <Label>Confirm Password</Label>
                <Input
                  type="password"
                  value={profileForm?.confirmPassword || ""}
                  onChange={(e) => setProfileForm?.({ ...profileForm, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                />
              </div>
            )}
          </div>
        )}
        <DialogFooter>
          {!isEditing ? (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl font-bold">
                Close
              </Button>
              <Button onClick={() => setIsEditing(true)} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold shadow-lg shadow-indigo-500/20">
                Edit Profile
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  if (onSave) {
                    onSave();
                  }
                }}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Save Changes
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
