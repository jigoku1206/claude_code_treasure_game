import { useState } from 'react';
import { useForm } from 'react-hook-form@7.55.0';
import { toast } from 'sonner@2.0.3';
import { useAuth } from '../../contexts/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from '../ui/form';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: 'login' | 'signup';
}

interface LoginFormValues {
  username: string;
  password: string;
}

interface SignupFormValues {
  username: string;
  password: string;
  confirmPassword: string;
}

/**
 * Login sub-form; calls auth.login and closes dialog on success.
 * Input: onClose (() => void)  Output: JSX form element
 */
function LoginForm({ onClose }: { onClose: () => void }) {
  const { login } = useAuth();
  const form = useForm<LoginFormValues>({
    defaultValues: { username: '', password: '' },
  });

  function onSubmit(values: LoginFormValues) {
    const ok = login(values.username, values.password);
    if (!ok) {
      form.setError('root', { message: 'Invalid username or password' });
      return;
    }
    toast(`Welcome back, ${values.username.toLowerCase()}!`);
    onClose();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          rules={{ required: 'Username is required', minLength: { value: 2, message: 'At least 2 characters' } }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="your username" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          rules={{ required: 'Password is required' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {form.formState.errors.root && (
          <p className="text-destructive text-sm">{form.formState.errors.root.message}</p>
        )}
        <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white">
          Login
        </Button>
      </form>
    </Form>
  );
}

/**
 * Signup sub-form; creates account and closes dialog on success.
 * Input: onClose (() => void)  Output: JSX form element
 */
function SignupForm({ onClose }: { onClose: () => void }) {
  const { signup } = useAuth();
  const form = useForm<SignupFormValues>({
    defaultValues: { username: '', password: '', confirmPassword: '' },
  });

  function onSubmit(values: SignupFormValues) {
    const ok = signup(values.username, values.password);
    if (!ok) {
      form.setError('username', { message: 'Username already taken' });
      return;
    }
    toast(`Account created! Welcome, ${values.username.toLowerCase()}!`);
    onClose();
  }

  const password = form.watch('password');

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="username"
          rules={{
            required: 'Username is required',
            minLength: { value: 2, message: 'At least 2 characters' },
            maxLength: { value: 20, message: 'At most 20 characters' },
            pattern: { value: /^[a-zA-Z0-9_]+$/, message: 'Only letters, numbers, and underscores' },
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Username</FormLabel>
              <FormControl>
                <Input placeholder="choose a username" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          rules={{
            required: 'Password is required',
            minLength: { value: 4, message: 'At least 4 characters' },
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="confirmPassword"
          rules={{
            required: 'Please confirm your password',
            validate: (value) => value === password || 'Passwords do not match',
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm Password</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white">
          Create Account
        </Button>
      </form>
    </Form>
  );
}

/**
 * Modal dialog with Login and Sign Up tabs for authentication.
 * Input: open (boolean), onOpenChange (fn), defaultTab ('login'|'signup')
 * Output: Dialog JSX
 */
export function AuthDialog({ open, onOpenChange, defaultTab = 'login' }: AuthDialogProps) {
  const [tab, setTab] = useState<string>(defaultTab);

  // Sync tab when defaultTab changes (e.g. user clicks Sign Up vs Login)
  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setTab(defaultTab);
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-amber-900">
            {tab === 'login' ? 'Welcome back!' : 'Join the adventure'}
          </DialogTitle>
        </DialogHeader>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full">
            <TabsTrigger value="login" className="flex-1">Login</TabsTrigger>
            <TabsTrigger value="signup" className="flex-1">Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="mt-4">
            <LoginForm onClose={() => onOpenChange(false)} />
          </TabsContent>
          <TabsContent value="signup" className="mt-4">
            <SignupForm onClose={() => onOpenChange(false)} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
