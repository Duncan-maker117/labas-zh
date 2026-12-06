import { useStudyHeartbeat } from "@/hooks/use-study-heartbeat";

export function StudyHeartbeatMount({ enabled }: { enabled: boolean }) {
  useStudyHeartbeat(enabled);
  return null;
}
