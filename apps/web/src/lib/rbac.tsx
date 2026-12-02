'use client';

import { createContext, useContext } from 'react';
import { Role } from '@ramchandrapur/types';

export interface IRbacContext {
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  loggedInRole: Role;
  userEmail: string;
}

export const RbacContext = createContext<IRbacContext>({
  activeRole: 'SUPER_ADMIN',
  setActiveRole: () => {},
  loggedInRole: 'SUPER_ADMIN',
  userEmail: '',
});

export const useRbac = () => useContext(RbacContext);
