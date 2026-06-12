/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LocalUser {
  uid: string;
  email: string;
  displayName: string;
}

const REGISTERED_USERS_KEY = "lessence_registered_users";
const CURRENT_USER_KEY = "lessence_current_user";

// Default admin users pre-registered for testing convenience
const DEFAULT_PRESET_USERS = [
  {
    uid: "admin-default-uid",
    email: "sk48556174@gmail.com",
    displayName: "系統管理員",
    password: "password123"
  }
];

export function getLocalUsers() {
  const stored = localStorage.getItem(REGISTERED_USERS_KEY);
  if (!stored) {
    // Initialize with default preset users
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(DEFAULT_PRESET_USERS));
    return DEFAULT_PRESET_USERS;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return DEFAULT_PRESET_USERS;
  }
}

export function registerUser(name: string, email: string, password: string): LocalUser {
  const trimmedEmail = email.trim().toLowerCase();
  if (!trimmedEmail) throw new Error("請輸入電子郵件。");
  if (!password || password.length < 6) throw new Error("密碼強度不足，請設定至少 6 位字元。");
  if (!name.trim()) throw new Error("請輸入姓名。");

  const users = getLocalUsers();
  const exists = users.find((u: any) => u.email.toLowerCase() === trimmedEmail);
  if (exists) {
    throw new Error("此電子郵件地址已被註冊使用。請直接進行登入。");
  }

  const newUser = {
    uid: "local-" + Math.random().toString(36).substr(2, 9),
    email: trimmedEmail,
    displayName: name.trim(),
    password: password
  };

  users.push(newUser);
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));

  // Auto login after registration
  const sessionUser: LocalUser = {
    uid: newUser.uid,
    email: newUser.email,
    displayName: newUser.displayName
  };
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
  return sessionUser;
}

export function loginUser(email: string, password: string): LocalUser {
  const trimmedEmail = email.trim().toLowerCase();
  const users = getLocalUsers();
  
  const user = users.find(
    (u: any) => u.email.toLowerCase() === trimmedEmail && u.password === password
  );

  if (!user) {
    throw new Error("電子郵件或密碼不正確，請重新檢查。");
  }

  const sessionUser: LocalUser = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName
  };
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
  return sessionUser;
}

export function logoutUser(): void {
  localStorage.removeItem(CURRENT_USER_KEY);
}

export function getCurrentUser(): LocalUser | null {
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch (e) {
    return null;
  }
}
