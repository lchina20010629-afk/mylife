"use client";

import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: null });

  return (
    <form action={action}>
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
