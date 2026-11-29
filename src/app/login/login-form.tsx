"use client";

import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { useActionState, useEffect } from "react";
import { forgetDiaryPassword, rememberDiaryPassword } from "@/lib/diary-session";
import { login, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: null });

  useEffect(() => {
    if (state.error) forgetDiaryPassword();
  }, [state.error]);

  return (
    <form
      action={(formData) => {
        const password = String(formData.get("password") ?? "");
        if (password) rememberDiaryPassword(password);
        action(formData);
      }}
    >
      <input type="hidden" name="next" value={next} />
      <TextField
        name="password"
        type="password"
        label="口令"
        autoComplete="current-password"
        autoFocus
        fullWidth
        required
        error={Boolean(state.error)}
        helperText={state.error ?? " "}
      />
      <Button type="submit" variant="contained" fullWidth disabled={pending} sx={{ mt: 1 }}>
        {pending ? "正在进入" : "进入"}
      </Button>
    </form>
  );
}
