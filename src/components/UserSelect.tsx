import type { User } from "../types";

interface UserSelectProps {
  users: ReadonlyArray<User>;
  selectedUserId: string | null;
  onSelectUser: (userId: string | null) => void;
}

export function UserSelect({ users, selectedUserId, onSelectUser }: UserSelectProps) {
  return (
    <div className="user-select">
      <label htmlFor="user-select-input" className="user-select-label">
        利用者
      </label>
      <select
        id="user-select-input"
        className="user-select-control"
        value={selectedUserId ?? ""}
        onChange={(event) => {
          const value = event.target.value;
          onSelectUser(value === "" ? null : value);
        }}
      >
        <option value="">利用者を選択してください</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}（{user.memberNumber}）
          </option>
        ))}
      </select>
    </div>
  );
}
