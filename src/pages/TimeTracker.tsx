import React, { useState, useEffect } from 'react';
import { User, TradingSession, Break } from '../types';
import { Play, Square, Clock, Calendar, TrendingUp, Coffee } from 'lucide-react';
import toast from 'react-hot-toast';

interface TimeTrackerProps {
  user: User;
}

const TimeTracker: React.FC<TimeTrackerProps> = ({ user }) => {
  const [sessions, setSessions] = useState<TradingSession[]>([]);
  const [currentSession, setCurrentSession] = useState<TradingSession | null>(null);
  const [currentBreak, setCurrentBreak] = useState<Break | null>(null);
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState(0);
  const [breakTimer, setBreakTimer] = useState(0);

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (currentSession && !currentSession.end_time) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [currentSession]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (currentBreak && !currentBreak.end_time) {
      interval = setInterval(() => {
        setBreakTimer(prev => prev + 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [currentBreak]);

  const fetchSessions = () => {
    try {
      const storedSessions = localStorage.getItem('tradetime-sessions');
      if (storedSessions) {
        const sessionsData = JSON.parse(storedSessions);
        setSessions(sessionsData);
        
        // Find active session
        const activeSession = sessionsData.find((s: TradingSession) => !s.end_time);
        if (activeSession) {
          setCurrentSession(activeSession);
          const startTime = new Date(activeSession.start_time).getTime();
          const now = new Date().getTime();
          setTimer(Math.floor((now - startTime) / 1000));
          
          // Find active break
          const activeBreak = activeSession.breaks?.find((b: Break) => !b.end_time);
          if (activeBreak) {
            setCurrentBreak(activeBreak);
            const breakStartTime = new Date(activeBreak.start_time).getTime();
            setBreakTimer(Math.floor((now - breakStartTime) / 1000));
          }
        }
      }
    } catch (error: any) {
      toast.error('Error fetching sessions');
    } finally {
      setLoading(false);
    }
  };

  const startSession = () => {
    try {
      const sessionData: TradingSession = {
        id: Date.now().toString(),
        user_id: user.id,
        start_time: new Date().toISOString(),
        end_time: undefined,
        breaks: [],
        total_time: undefined,
        notes: '',
        created_at: new Date().toISOString(),
      };

      const updatedSessions = [sessionData, ...sessions];
      localStorage.setItem('tradetime-sessions', JSON.stringify(updatedSessions));
      setSessions(updatedSessions);
      setCurrentSession(sessionData);
      setTimer(0);
      toast.success('Trading session started!');
    } catch (error: any) {
      toast.error('Error starting session');
    }
  };

  const endSession = () => {
    if (!currentSession) return;

    try {
      const endTime = new Date().toISOString();
      const totalTime = Math.floor((new Date(endTime).getTime() - new Date(currentSession.start_time).getTime()) / 1000);

      const updatedSessions = sessions.map(session => 
        session.id === currentSession.id 
          ? { ...session, end_time: endTime, total_time: totalTime }
          : session
      );
      
      localStorage.setItem('tradetime-sessions', JSON.stringify(updatedSessions));
      setSessions(updatedSessions);
      setCurrentSession(null);
      setCurrentBreak(null);
      setTimer(0);
      setBreakTimer(0);
      toast.success('Trading session ended!');
    } catch (error: any) {
      toast.error('Error ending session');
    }
  };

  const startBreak = () => {
    if (!currentSession) return;

    try {
      const breakData: Break = {
        id: Date.now().toString(),
        session_id: currentSession.id,
        start_time: new Date().toISOString(),
        end_time: undefined,
        duration: undefined,
      };

      const updatedSessions = sessions.map(session => 
        session.id === currentSession.id 
          ? { ...session, breaks: [...(session.breaks || []), breakData] }
          : session
      );
      
      localStorage.setItem('tradetime-sessions', JSON.stringify(updatedSessions));
      setSessions(updatedSessions);
      setCurrentBreak(breakData);
      setBreakTimer(0);
      toast.success('Break started!');
    } catch (error: any) {
      toast.error('Error starting break');
    }
  };

  const endBreak = () => {
    if (!currentBreak) return;

    try {
      const endTime = new Date().toISOString();
      const duration = Math.floor((new Date(endTime).getTime() - new Date(currentBreak.start_time).getTime()) / 1000);

      const updatedSessions = sessions.map(session => 
        session.id === currentSession?.id 
          ? {
              ...session,
              breaks: session.breaks?.map(breakItem => 
                breakItem.id === currentBreak.id 
                  ? { ...breakItem, end_time: endTime, duration: duration }
                  : breakItem
              ) || []
            }
          : session
      );
      
      localStorage.setItem('tradetime-sessions', JSON.stringify(updatedSessions));
      setSessions(updatedSessions);
      setCurrentBreak(null);
      setBreakTimer(0);
      toast.success('Break ended!');
    } catch (error: any) {
      toast.error('Error ending break');
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTodayStats = () => {
    const today = new Date().toDateString();
    const todaySessions = sessions.filter((s: TradingSession) => 
      new Date(s.start_time).toDateString() === today
    );

    const totalTime = todaySessions.reduce((sum, s) => sum + (s.total_time || 0), 0);
    const totalBreaks = todaySessions.reduce((sum, s) => 
      sum + (s.breaks?.reduce((breakSum, b) => breakSum + (b.duration || 0), 0) || 0), 0
    );

    return {
      sessions: todaySessions.length,
      totalTime,
      totalBreaks,
      netTime: totalTime - totalBreaks,
    };
  };

  const todayStats = getTodayStats();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Time Tracker</h1>
        <p className="text-gray-400">Track your trading sessions and breaks</p>
      </div>

      {/* Current Session Status */}
      <div className="bg-dark-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Current Session</h2>
          <div className="flex items-center space-x-2">
            {currentSession ? (
              <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-medium">
                Active
              </span>
            ) : (
              <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-sm font-medium">
                No Active Session
              </span>
            )}
          </div>
        </div>

        {currentSession ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-400">Session Duration</div>
                <div className="text-3xl font-mono text-white">{formatTime(timer)}</div>
              </div>
              <div className="flex space-x-3">
                {currentBreak ? (
                  <button
                    onClick={endBreak}
                    className="flex items-center px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-white transition-colors"
                  >
                    <Square className="h-4 w-4 mr-2" />
                    End Break
                  </button>
                ) : (
                  <button
                    onClick={startBreak}
                    className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white transition-colors"
                  >
                    <Coffee className="h-4 w-4 mr-2" />
                    Start Break
                  </button>
                )}
                <button
                  onClick={endSession}
                  className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors"
                >
                  <Square className="h-4 w-4 mr-2" />
                  End Session
                </button>
              </div>
            </div>

            {currentBreak && (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Coffee className="h-5 w-5 text-yellow-400" />
                    <span className="text-yellow-400 font-medium">On Break</span>
                  </div>
                  <div className="text-xl font-mono text-yellow-400">{formatTime(breakTimer)}</div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <div className="text-gray-400 mb-4">No active trading session</div>
            <button
              onClick={startSession}
              className="flex items-center mx-auto px-6 py-3 bg-primary-600 hover:bg-primary-700 rounded-lg text-white transition-colors"
            >
              <Play className="h-5 w-5 mr-2" />
              Start Trading Session
            </button>
          </div>
        )}
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-dark-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Today's Sessions</p>
              <p className="text-2xl font-bold text-white">{todayStats.sessions}</p>
            </div>
          </div>
        </div>

        <div className="bg-dark-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Clock className="h-6 w-6 text-green-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Total Time</p>
              <p className="text-2xl font-bold text-white">{formatTime(todayStats.totalTime)}</p>
            </div>
          </div>
        </div>

        <div className="bg-dark-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <Coffee className="h-6 w-6 text-yellow-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Break Time</p>
              <p className="text-2xl font-bold text-white">{formatTime(todayStats.totalBreaks)}</p>
            </div>
          </div>
        </div>

        <div className="bg-dark-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-400">Net Time</p>
              <p className="text-2xl font-bold text-white">{formatTime(todayStats.netTime)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="bg-dark-800 rounded-lg overflow-hidden">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Recent Sessions</h2>
          {sessions.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <div className="text-gray-400">No sessions recorded yet</div>
              <button
                onClick={startSession}
                className="mt-2 text-primary-400 hover:text-primary-300"
              >
                Start your first session
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {sessions.slice(0, 10).map((session) => (
                <div key={session.id} className="flex items-center justify-between p-4 bg-dark-700 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`w-3 h-3 rounded-full ${
                      session.end_time ? 'bg-green-500' : 'bg-blue-500 animate-pulse'
                    }`}></div>
                    <div>
                      <div className="font-medium text-white">
                        {new Date(session.start_time).toLocaleDateString()} - {new Date(session.start_time).toLocaleTimeString()}
                      </div>
                      <div className="text-sm text-gray-400">
                        Duration: {session.total_time ? formatTime(session.total_time) : 'In Progress'}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-400">
                      {session.breaks?.length || 0} breaks
                    </div>
                    {session.total_time && (
                      <div className="text-sm text-gray-400">
                        Net: {formatTime(session.total_time - (session.breaks?.reduce((sum, b) => sum + (b.duration || 0), 0) || 0))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-dark-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Trading Time Management Tips</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-400">
          <div className="space-y-2">
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>Take regular breaks every 1-2 hours to maintain focus</div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>Track your most productive trading hours</div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>Set daily time limits to prevent overtrading</div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>Use breaks for stretching and eye rest</div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>Review your time tracking data weekly</div>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <div>Balance screen time with physical activity</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeTracker; 