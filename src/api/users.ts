import { getUsers } from "../store";
import type { User } from "../types";
import { ensureSeedData } from "./seed";

export async function listUsers(): Promise<User[]> {
  ensureSeedData();
  return getUsers();
}
