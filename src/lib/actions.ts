'use server';

import { z } from 'zod';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import vm from 'vm';

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export async function login(prevState: any, formData: FormData) {
  try {
    const { username, password } = loginSchema.parse(Object.fromEntries(formData));

    if (username === 'admin' && password === 'password') {
      const session = { user: 'admin', loggedInAt: Date.now() };
      cookies().set('session', JSON.stringify(session), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24 * 7, // 1 week
        path: '/',
      });
    } else {
      return { message: 'Invalid credentials. Hint: admin / password' };
    }
  } catch (error) {
    return { message: 'An error occurred during login.' };
  }
  redirect('/');
}

export async function logout() {
  cookies().delete('session');
  redirect('/login');
}

export async function executeCode(code: string): Promise<{ output: string; error: string | null; }> {
  let logs: any[] = [];
  
  const customConsole = {
      log: (...args: any[]) => {
          logs.push(args.map(arg => {
            try {
              if (typeof arg === 'object' && arg !== null) {
                return JSON.stringify(arg, null, 2);
              }
              return String(arg);
            } catch {
              return '[Unserializable Object]';
            }
          }).join(' '));
      },
      error: (...args: any[]) => {
          logs.push(`ERROR: ${args.map(arg => {
            if (arg instanceof Error) {
                return arg.stack || arg.message;
            }
            try {
              if (typeof arg === 'object' && arg !== null) {
                return JSON.stringify(arg, null, 2);
              }
              return String(arg);
            } catch {
              return '[Unserializable Object]';
            }
          }).join(' ')}`);
      },
  };

  const sandbox = {
      console: customConsole,
  };
  const context = vm.createContext(sandbox);

  try {
      vm.runInContext(code, context, { timeout: 5000 });
      return { output: logs.join('\n'), error: null };
  } catch (e: any) {
      const errorOutput = e instanceof Error ? (e.stack || e.message) : String(e);
      return { output: logs.join('\n'), error: errorOutput };
  }
}
