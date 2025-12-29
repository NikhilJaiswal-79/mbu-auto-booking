import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, Brain, CheckCircle, XCircle, Trophy, BookOpen, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { getStudentBookings } from '@/db/api';
import type { BookingWithDetails } from '@/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

// Question structure from Gemini API
interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface QuizAnswer {
  question: string;
  selectedAnswer: number;
  correctAnswer: number;
  isCorrect: boolean;
  explanation: string;
  options: string[];
}

export default function QuizPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Ride status check
  const [hasConfirmedRide, setHasConfirmedRide] = useState<boolean | null>(null);
  const [checkingRide, setCheckingRide] = useState(true);
  
  // Preference states
  const [language, setLanguage] = useState<string>('');
  const [context, setContext] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('');
  
  // Quiz states
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizEnded, setQuizEnded] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const [showEndDialog, setShowEndDialog] = useState(false);

  // Check for confirmed ride on mount
  useEffect(() => {
    checkForConfirmedRide();
  }, [user]);

  const checkForConfirmedRide = async () => {
    if (!user) {
      setCheckingRide(false);
      return;
    }

    try {
      const bookings = await getStudentBookings(user.id);
      const confirmedRide = bookings.find(
        (b: BookingWithDetails) => b.status === 'confirmed' || b.status === 'in_progress'
      );
      
      setHasConfirmedRide(!!confirmedRide);
    } catch (error) {
      console.error('Error checking ride status:', error);
      setHasConfirmedRide(false);
    } finally {
      setCheckingRide(false);
    }
  };

  // Generate question using Gemini API
  const generateQuestion = async () => {
    setLoadingQuestion(true);
    try {
      const previousQuestions = answers.map(a => a.question);
      
      const { data, error } = await supabase.functions.invoke('generate-quiz-question', {
        body: {
          language,
          context,
          difficulty,
          previousQuestions
        }
      });

      if (error) {
        const errorMsg = await error?.context?.text();
        console.error('Edge function error:', errorMsg || error?.message);
        toast.error('Failed to generate question. Please try again.');
        return null;
      }

      if (!data?.success || !data?.question) {
        toast.error('Failed to generate question. Please try again.');
        return null;
      }

      return data.question as Question;
    } catch (error) {
      console.error('Error generating question:', error);
      toast.error('Failed to generate question. Please try again.');
      return null;
    } finally {
      setLoadingQuestion(false);
    }
  };

  const handleStartQuiz = async () => {
    if (!language || !context || !difficulty) {
      toast.error('Please select all preferences before starting');
      return;
    }
    
    setQuizStarted(true);
    setQuestionCount(1);
    const question = await generateQuestion();
    if (question) {
      setCurrentQuestion(question);
      toast.success('Quiz started! Good luck! 🎯');
    } else {
      setQuizStarted(false);
      toast.error('Failed to start quiz. Please try again.');
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = async () => {
    if (selectedAnswer === null || !currentQuestion) {
      toast.error('Please select an answer');
      return;
    }

    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    const answer: QuizAnswer = {
      question: currentQuestion.question,
      selectedAnswer,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect,
      explanation: currentQuestion.explanation,
      options: currentQuestion.options,
    };

    setAnswers([...answers, answer]);
    setSelectedAnswer(null);
    setQuestionCount(questionCount + 1);

    // Generate next question
    const nextQuestion = await generateQuestion();
    if (nextQuestion) {
      setCurrentQuestion(nextQuestion);
    } else {
      toast.error('Failed to load next question');
    }
  };

  const handleEndQuiz = () => {
    if (answers.length === 0) {
      toast.error('Answer at least one question before ending');
      return;
    }
    setShowEndDialog(true);
  };

  const confirmEndQuiz = () => {
    setShowEndDialog(false);
    setQuizEnded(true);
    toast.success('Quiz completed! 🎉');
  };

  const handleRestartQuiz = () => {
    setQuizStarted(false);
    setQuizEnded(false);
    setCurrentQuestion(null);
    setSelectedAnswer(null);
    setAnswers([]);
    setQuestionCount(0);
    setLanguage('');
    setContext('');
    setDifficulty('');
  };

  const calculateScore = () => {
    const correct = answers.filter(a => a.isCorrect).length;
    return { correct, total: answers.length };
  };

  const incorrectAnswers = answers.filter(a => !a.isCorrect);

  // Loading state while checking ride
  if (checkingRide) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-blue-50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-500" />
            <p className="text-muted-foreground">Checking ride status...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // No confirmed ride - show error
  if (hasConfirmedRide === false) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-blue-50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20">
        <div className="container py-8 max-w-2xl">
          <Button
            variant="ghost"
            onClick={() => navigate('/student/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle>Quiz Not Available</CardTitle>
                  <CardDescription>You need a confirmed ride to play the quiz</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  The quiz feature is only available during your ride, after the driver has confirmed your booking.
                </p>
                <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">
                    💡 How to access the quiz:
                  </p>
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Book a ride from the dashboard</li>
                    <li>Wait for a driver to confirm your booking</li>
                    <li>Once confirmed, return here to start the quiz</li>
                  </ol>
                </div>
                <Button 
                  onClick={() => navigate('/student/book')}
                  className="w-full bg-purple-500 hover:bg-purple-600"
                >
                  Book a Ride
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Preference Selection Screen
  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-blue-50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20">
        <div className="container py-8 max-w-2xl">
          <Button
            variant="ghost"
            onClick={() => navigate('/student/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                  <Brain className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle>In-Journey Quiz</CardTitle>
                  <CardDescription>Customize your learning experience</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label className="mb-2 block">Coding Language</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select programming language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Python">🐍 Python</SelectItem>
                      <SelectItem value="JavaScript">⚡ JavaScript</SelectItem>
                      <SelectItem value="Java">☕ Java</SelectItem>
                      <SelectItem value="C++">⚙️ C++</SelectItem>
                      <SelectItem value="TypeScript">📘 TypeScript</SelectItem>
                      <SelectItem value="Go">🔷 Go</SelectItem>
                      <SelectItem value="Rust">🦀 Rust</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="mb-2 block">Question Context</Label>
                  <Select value={context} onValueChange={setContext}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject area" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Data Structures">📊 Data Structures</SelectItem>
                      <SelectItem value="Algorithms">🔄 Algorithms</SelectItem>
                      <SelectItem value="Syntax">📝 Syntax</SelectItem>
                      <SelectItem value="Web Development">🌐 Web Development</SelectItem>
                      <SelectItem value="Object-Oriented Programming">🎯 OOP</SelectItem>
                      <SelectItem value="Design Patterns">🏗️ Design Patterns</SelectItem>
                      <SelectItem value="Testing">🧪 Testing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="mb-2 block">Difficulty Level</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">🌱 Beginner</SelectItem>
                      <SelectItem value="Intermediate">🌿 Intermediate</SelectItem>
                      <SelectItem value="Advanced">🌳 Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button 
                onClick={handleStartQuiz}
                disabled={!language || !context || !difficulty || loadingQuestion}
                className="w-full bg-purple-500 hover:bg-purple-600"
                size="lg"
              >
                {loadingQuestion ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating Questions...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-5 w-5" />
                    Start Quiz
                  </>
                )}
              </Button>

              <div className="text-sm text-muted-foreground text-center space-y-2">
                <p>💡 Tip: Questions are generated dynamically using AI</p>
                <p>🎯 The quiz continues until you decide to end it</p>
                <p>📝 Solutions are shown only at the end</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Results Screen
  if (quizEnded) {
    const { correct, total } = calculateScore();
    const percentage = Math.round((correct / total) * 100);

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-blue-50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20">
        <div className="container py-8 max-w-4xl">
          <Button
            variant="ghost"
            onClick={() => navigate('/student/dashboard')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle>Quiz Results</CardTitle>
                  <CardDescription>Great job completing the quiz!</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className="text-5xl font-bold text-purple-500 mb-2">
                  {correct} / {total}
                </div>
                <div className="text-2xl font-semibold mb-4">
                  Score: {percentage}%
                </div>
                <div className="flex gap-4 justify-center">
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    <CheckCircle className="mr-1 h-4 w-4" />
                    {correct} Correct
                  </Badge>
                  <Badge variant="outline" className="text-red-600 border-red-600">
                    <XCircle className="mr-1 h-4 w-4" />
                    {total - correct} Incorrect
                  </Badge>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  onClick={handleRestartQuiz}
                  className="flex-1 bg-purple-500 hover:bg-purple-600"
                >
                  <Brain className="mr-2 h-4 w-4" />
                  Take Another Quiz
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* All Questions Review */}
          <Card>
            <CardHeader>
              <CardTitle>Complete Quiz Review</CardTitle>
              <CardDescription>All questions with answers and explanations</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {answers.map((answer, index) => (
                <Card 
                  key={index} 
                  className={answer.isCorrect ? 'border-green-200 dark:border-green-800' : 'border-red-200 dark:border-red-800'}
                >
                  <CardContent className="pt-4">
                    <div className="mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={answer.isCorrect ? 'default' : 'destructive'}>
                          Question {index + 1}
                        </Badge>
                        {answer.isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <p className="font-semibold text-lg">{answer.question}</p>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-start gap-2">
                        {answer.isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                        )}
                        <div>
                          <p className="text-sm font-medium">Your Answer:</p>
                          <p className="text-sm">{answer.options[answer.selectedAnswer]}</p>
                        </div>
                      </div>
                      
                      {!answer.isCorrect && (
                        <div className="flex items-start gap-2">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-green-600">Correct Answer:</p>
                            <p className="text-sm">{answer.options[answer.correctAnswer]}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
                      <p className="text-sm font-medium text-blue-600 mb-1">💡 Explanation:</p>
                      <p className="text-sm">{answer.explanation}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Quiz Screen
  if (!currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-blue-50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-500" />
            <p className="text-muted-foreground">Loading question...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-background to-blue-50 dark:from-purple-950/20 dark:via-background dark:to-blue-950/20">
      <div className="container py-8 max-w-3xl">
        <div className="flex justify-between items-center mb-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/student/dashboard')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button
            variant="destructive"
            onClick={handleEndQuiz}
          >
            End Quiz
          </Button>
        </div>

        <Card className="mb-4">
          <CardContent className="pt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">
                Question {questionCount}
              </span>
              <span className="text-sm text-muted-foreground">
                {answers.length} answered
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="outline">{language}</Badge>
              <Badge variant="outline">{context}</Badge>
              <Badge variant="outline">{difficulty}</Badge>
            </div>
            <CardTitle className="text-2xl">{currentQuestion.question}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-6">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={loadingQuestion}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedAnswer === index
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20'
                      : 'border-border hover:border-purple-300 hover:bg-purple-50/50 dark:hover:bg-purple-950/10'
                  } ${loadingQuestion ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === index
                        ? 'border-purple-500 bg-purple-500'
                        : 'border-border'
                    }`}>
                      {selectedAnswer === index && (
                        <CheckCircle className="h-4 w-4 text-white" />
                      )}
                    </div>
                    <span className="font-medium">{option}</span>
                  </div>
                </button>
              ))}
            </div>

            <Button
              onClick={handleSubmitAnswer}
              disabled={selectedAnswer === null || loadingQuestion}
              className="w-full bg-purple-500 hover:bg-purple-600"
              size="lg"
            >
              {loadingQuestion ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Loading Next Question...
                </>
              ) : (
                'Submit & Next Question'
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* End Quiz Confirmation Dialog */}
      <AlertDialog open={showEndDialog} onOpenChange={setShowEndDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>End Quiz?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to end the quiz? You have answered {answers.length} question{answers.length !== 1 ? 's' : ''}.
              Your results will be shown after ending.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continue Quiz</AlertDialogCancel>
            <AlertDialogAction onClick={confirmEndQuiz} className="bg-purple-500 hover:bg-purple-600">
              End & Show Results
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
