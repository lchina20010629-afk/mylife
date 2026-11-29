"use client";

import { logout } from "@/app/(reader)/actions";
import { clearDiaryBackup } from "@/lib/browser-journal";
import { forgetDiaryPassword } from "@/lib/diary-session";

export function LogoutButton() {
  return (
    <form
      action={logout}
      onSubmit={async (event) => {
        event.preventDefault();
        forgetDiaryPassword();
        await clearDiaryBackup().catch(() => undefined);
        await logout();
      }}
    >
      <button type="submit" className="text-button">
        退出
      </button>
    </form>
  );
}
