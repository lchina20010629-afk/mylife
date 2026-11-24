import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";

export default function Loading() {
  return (
    <Stack spacing={1.5} className="rise">
      <Skeleton variant="text" width={96} height={28} />
      <Skeleton variant="text" width={140} height={44} />
      <Skeleton variant="rounded" height={148} sx={{ borderRadius: "20px" }} />
      <Skeleton variant="rounded" height={92} sx={{ borderRadius: "20px" }} />
      <Box />
    </Stack>
  );
}
