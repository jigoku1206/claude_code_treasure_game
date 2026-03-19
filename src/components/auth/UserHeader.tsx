import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { AuthDialog } from './AuthDialog';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';

/**
 * Shows score history for the logged-in user in a modal dialog.
 * Input: open (boolean), onOpenChange (fn)  Output: Dialog JSX
 */
function ScoreHistoryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useAuth();
  const scores = user?.scores ?? [];

  const totalGames = scores.length;
  const bestScore = totalGames > 0 ? Math.max(...scores) : 0;
  const totalEarned = scores.reduce((sum, s) => sum + s, 0);

  const reversed = [...scores].reverse();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-amber-900">My Score History</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 mt-2">
          <Card>
            <CardHeader className="p-3 pb-1">
              <CardTitle className="text-xs text-muted-foreground">Games</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <p className="text-2xl font-bold text-amber-800">{totalGames}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="p-3 pb-1">
              <CardTitle className="text-xs text-muted-foreground">Best Score</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <p className={`text-2xl font-bold ${bestScore >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${bestScore}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="p-3 pb-1">
              <CardTitle className="text-xs text-muted-foreground">Total Earned</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <p className={`text-2xl font-bold ${totalEarned >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${totalEarned}
              </p>
            </CardContent>
          </Card>
        </div>

        {totalGames === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            No games played yet. Play a round to record your first score!
          </p>
        ) : (
          <ScrollArea className="h-48 mt-2 rounded-md border p-2">
            <div className="space-y-1">
              {reversed.map((s, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center px-2 py-1 rounded text-sm"
                >
                  <span className="text-muted-foreground">Game {totalGames - i}</span>
                  <span className={`font-semibold ${s >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${s}
                  </span>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * Top bar showing guest controls or authenticated user info and actions.
 * Input: none  Output: header JSX element
 */
export function UserHeader() {
  const { user, logout } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [scoresOpen, setScoresOpen] = useState(false);

  /**
   * Opens the auth dialog with the given tab selected.
   * Input: tab ('login'|'signup')  Output: void
   */
  function openAuth(tab: 'login' | 'signup') {
    setAuthTab(tab);
    setAuthOpen(true);
  }

  return (
    <header className="w-full flex items-center justify-between px-6 py-3 bg-amber-800/10 border-b border-amber-200">
      {user ? (
        <>
          <div className="flex items-center gap-3">
            <Avatar className="size-8 bg-amber-600">
              <AvatarFallback className="bg-amber-600 text-white text-xs font-bold">
                {user.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-amber-900 font-medium">{user.username}</span>
            <Badge variant="secondary" className="text-xs">Explorer</Badge>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-amber-400 text-amber-800 hover:bg-amber-100"
              onClick={() => setScoresOpen(true)}
            >
              My Scores
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-amber-700 hover:bg-amber-100"
              onClick={logout}
            >
              Logout
            </Button>
          </div>
        </>
      ) : (
        <>
          <span className="text-amber-700 text-sm italic">Playing as Guest</span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-amber-400 text-amber-800 hover:bg-amber-100"
              onClick={() => openAuth('signup')}
            >
              Sign Up
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-amber-700 hover:bg-amber-100"
              onClick={() => openAuth('login')}
            >
              Login
            </Button>
          </div>
        </>
      )}

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} defaultTab={authTab} />
      <ScoreHistoryDialog open={scoresOpen} onOpenChange={setScoresOpen} />
    </header>
  );
}
