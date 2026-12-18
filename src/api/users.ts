import type { User } from "../types";

const MOCK_USERS: ReadonlyArray<User> = [
  { id: "user-1", name: "Sample User A", memberNumber: "M-0001" },
  { id: "user-2", name: "Sample User B", memberNumber: "M-0002" },
  { id: "user-3", name: "Sample User C", memberNumber: "M-0003" },
];

export async function listUsers(): Promise<User[]> {
  return MOCK_USERS.map((user) => ({ ...user }));
}
