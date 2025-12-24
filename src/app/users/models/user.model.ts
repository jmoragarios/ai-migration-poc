export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  status: 'Active' | 'Inactive';
  firstName: string;
  lastName: string;
  phone: string;
  timeZone: string;
  isPowerEnergyAlarmSuppressed: boolean;
}

export type NewUser = Omit<User, 'id' | 'name' | 'username'> & {
  firstName: string;
  lastName: string;
};
