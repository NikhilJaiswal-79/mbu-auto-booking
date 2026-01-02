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

// Fallback question bank (used when Gemini API is not available)
const fallbackQuestions: Record<string, Record<string, Record<string, Question[]>>> = {
  Python: {
    'Data Structures': {
      Beginner: [
        {
          question: 'Which data structure uses LIFO (Last In First Out) principle?',
          options: ['Queue', 'Stack', 'Array', 'Tree'],
          correctAnswer: 1,
          explanation: 'A Stack follows the LIFO principle where the last element added is the first one to be removed, like a stack of plates.'
        },
        {
          question: 'What is the time complexity of accessing an element in a list by index?',
          options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
          correctAnswer: 2,
          explanation: 'Accessing an element by index in a Python list is O(1) because lists are implemented as dynamic arrays with direct index access.'
        },
        {
          question: 'Which method is used to add an element to the end of a list?',
          options: ['add()', 'append()', 'insert()', 'push()'],
          correctAnswer: 1,
          explanation: 'The append() method adds an element to the end of a list. The add() method is used for sets, insert() requires an index, and push() is not a Python list method.'
        }
      ],
      Intermediate: [
        {
          question: 'What is the average time complexity of dictionary lookup in Python?',
          options: ['O(log n)', 'O(1)', 'O(n)', 'O(n²)'],
          correctAnswer: 1,
          explanation: 'Python dictionaries use hash tables, providing O(1) average time complexity for lookups, insertions, and deletions.'
        },
        {
          question: 'Which data structure would you use to implement a breadth-first search?',
          options: ['Stack', 'Queue', 'Heap', 'Tree'],
          correctAnswer: 1,
          explanation: 'BFS uses a Queue (FIFO) to explore nodes level by level, ensuring nodes are visited in order of their distance from the start.'
        }
      ],
      Advanced: [
        {
          question: 'What is the space complexity of a recursive function that makes n recursive calls?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          correctAnswer: 2,
          explanation: 'Each recursive call adds a frame to the call stack, so n recursive calls require O(n) space for the call stack.'
        }
      ]
    },
    Algorithms: {
      Beginner: [
        {
          question: 'What is the time complexity of linear search?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          correctAnswer: 2,
          explanation: 'Linear search has O(n) time complexity because it may need to check every element in the worst case.'
        }
      ],
      Intermediate: [
        {
          question: 'Which sorting algorithm has the best average time complexity?',
          options: ['Bubble Sort', 'Quick Sort', 'Selection Sort', 'Insertion Sort'],
          correctAnswer: 1,
          explanation: 'Quick Sort has O(n log n) average time complexity, which is better than O(n²) algorithms like Bubble Sort.'
        }
      ],
      Advanced: [
        {
          question: 'What is the time complexity of the Bellman-Ford algorithm?',
          options: ['O(V + E)', 'O(V²)', 'O(VE)', 'O(E log V)'],
          correctAnswer: 2,
          explanation: 'Bellman-Ford algorithm has O(VE) time complexity where V is vertices and E is edges, as it relaxes all edges V-1 times.'
        }
      ]
    }
  },
  JavaScript: {
    'Data Structures': {
      Beginner: [
        {
          question: 'Which method adds an element to the end of an array?',
          options: ['pop()', 'push()', 'shift()', 'unshift()'],
          correctAnswer: 1,
          explanation: 'The push() method adds one or more elements to the end of an array and returns the new length.'
        },
        {
          question: 'What does the spread operator (...) do with arrays?',
          options: ['Removes elements', 'Copies elements', 'Sorts elements', 'Filters elements'],
          correctAnswer: 1,
          explanation: 'The spread operator (...) expands an array into individual elements, useful for copying or combining arrays.'
        }
      ],
      Intermediate: [
        {
          question: 'What is the difference between Map and Object in JavaScript?',
          options: ['No difference', 'Map allows any key type', 'Object is faster', 'Map is deprecated'],
          correctAnswer: 1,
          explanation: 'Map allows any data type as keys (including objects), while Object keys are always strings or symbols.'
        }
      ],
      Advanced: [
        {
          question: 'What is the time complexity of WeakMap lookup?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          correctAnswer: 0,
          explanation: 'WeakMap uses hash table implementation, providing O(1) average time complexity for lookups.'
        }
      ]
    },
    Syntax: {
      Beginner: [
        {
          question: 'What is the correct way to declare a constant in JavaScript?',
          options: ['var x = 5', 'let x = 5', 'const x = 5', 'constant x = 5'],
          correctAnswer: 2,
          explanation: 'The const keyword is used to declare constants in JavaScript. The value cannot be reassigned.'
        },
        {
          question: 'Which keyword is used to declare a block-scoped variable?',
          options: ['var', 'let', 'const', 'function'],
          correctAnswer: 1,
          explanation: 'The let keyword declares a block-scoped variable, unlike var which is function-scoped.'
        }
      ],
      Intermediate: [
        {
          question: 'What does the ?? operator do in JavaScript?',
          options: ['Logical OR', 'Nullish coalescing', 'Optional chaining', 'Type checking'],
          correctAnswer: 1,
          explanation: 'The ?? (nullish coalescing) operator returns the right operand when the left is null or undefined.'
        }
      ],
      Advanced: [
        {
          question: 'What is the purpose of Symbol.iterator in JavaScript?',
          options: ['Type conversion', 'Make objects iterable', 'Create symbols', 'Define properties'],
          correctAnswer: 1,
          explanation: 'Symbol.iterator is used to define the default iterator for an object, making it iterable in for...of loops.'
        }
      ]
    },
    Algorithms: {
      Beginner: [
        {
          question: 'What is the time complexity of Array.includes()?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          correctAnswer: 2,
          explanation: 'Array.includes() performs a linear search, checking each element until found, resulting in O(n) complexity.'
        }
      ],
      Intermediate: [
        {
          question: 'Which array method is best for finding a single element?',
          options: ['filter()', 'find()', 'map()', 'reduce()'],
          correctAnswer: 1,
          explanation: 'find() returns the first element that matches the condition and stops searching, making it efficient for single elements.'
        }
      ],
      Advanced: [
        {
          question: 'What is the time complexity of Array.sort() in JavaScript?',
          options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
          correctAnswer: 1,
          explanation: 'JavaScript\'s Array.sort() typically uses Timsort algorithm with O(n log n) time complexity.'
        }
      ]
    },
    'Web Development': {
      Beginner: [
        {
          question: 'Which method is used to select an element by ID?',
          options: ['querySelector()', 'getElementById()', 'getElementsByClass()', 'selectById()'],
          correctAnswer: 1,
          explanation: 'getElementById() is the standard method to select an element by its ID attribute.'
        }
      ],
      Intermediate: [
        {
          question: 'What does event.preventDefault() do?',
          options: ['Stops propagation', 'Prevents default action', 'Removes event', 'Delays event'],
          correctAnswer: 1,
          explanation: 'event.preventDefault() prevents the default action of an event, like form submission or link navigation.'
        }
      ],
      Advanced: [
        {
          question: 'What is the purpose of the IntersectionObserver API?',
          options: ['Detect clicks', 'Monitor visibility', 'Handle errors', 'Manage state'],
          correctAnswer: 1,
          explanation: 'IntersectionObserver API monitors when elements enter or leave the viewport, useful for lazy loading and infinite scroll.'
        }
      ]
    }
  },
  Java: {
    'Data Structures': {
      Beginner: [
        {
          question: 'Which collection allows duplicate elements?',
          options: ['Set', 'List', 'Map', 'Queue'],
          correctAnswer: 1,
          explanation: 'List interface (ArrayList, LinkedList) allows duplicate elements, while Set does not.'
        }
      ],
      Intermediate: [
        {
          question: 'What is the difference between ArrayList and LinkedList?',
          options: ['No difference', 'ArrayList uses array, LinkedList uses nodes', 'LinkedList is faster', 'ArrayList is deprecated'],
          correctAnswer: 1,
          explanation: 'ArrayList uses a dynamic array internally, while LinkedList uses doubly-linked nodes.'
        }
      ],
      Advanced: [
        {
          question: 'What is the time complexity of HashMap.get()?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
          correctAnswer: 0,
          explanation: 'HashMap uses hashing to provide O(1) average time complexity for get operations.'
        }
      ]
    }
  },
  'C++': {
    'Data Structures': {
      Beginner: [
        {
          question: 'Which STL container uses LIFO principle?',
          options: ['queue', 'stack', 'vector', 'list'],
          correctAnswer: 1,
          explanation: 'std::stack is a container adapter that provides LIFO (Last In First Out) access.'
        }
      ],
      Intermediate: [
        {
          question: 'What is the time complexity of vector.push_back()?',
          options: ['O(1) amortized', 'O(n)', 'O(log n)', 'O(n²)'],
          correctAnswer: 0,
          explanation: 'vector.push_back() has O(1) amortized time complexity, though occasional resizing takes O(n).'
        }
      ],
      Advanced: [
        {
          question: 'What is the difference between map and unordered_map?',
          options: ['No difference', 'map is sorted, unordered_map uses hashing', 'unordered_map is deprecated', 'map is faster'],
          correctAnswer: 1,
          explanation: 'map uses a balanced tree (O(log n) operations), while unordered_map uses hashing (O(1) average operations).'
        }
      ]
    }
  },
  TypeScript: {
    Syntax: {
      Beginner: [
        {
          question: 'What is the correct way to define a type in TypeScript?',
          options: ['type Name = string', 'var Name: type = string', 'define Name string', 'Name: string'],
          correctAnswer: 0,
          explanation: 'The type keyword is used to create type aliases in TypeScript: type Name = string.'
        }
      ],
      Intermediate: [
        {
          question: 'What does the "?" symbol mean in TypeScript?',
          options: ['Required', 'Optional', 'Nullable', 'Unknown'],
          correctAnswer: 1,
          explanation: 'The ? symbol marks a property or parameter as optional in TypeScript.'
        }
      ],
      Advanced: [
        {
          question: 'What is a mapped type in TypeScript?',
          options: ['Array type', 'Type transformation', 'Map data structure', 'Type guard'],
          correctAnswer: 1,
          explanation: 'Mapped types transform properties of an existing type to create a new type, like Partial<T> or Readonly<T>.'
        }
      ]
    }
  },
  Go: {
    Syntax: {
      Beginner: [
        {
          question: 'How do you declare a variable in Go?',
          options: ['var x int', 'int x', 'x: int', 'declare x int'],
          correctAnswer: 0,
          explanation: 'In Go, variables are declared using the var keyword: var x int.'
        }
      ],
      Intermediate: [
        {
          question: 'What does the := operator do in Go?',
          options: ['Assignment', 'Short variable declaration', 'Comparison', 'Type assertion'],
          correctAnswer: 1,
          explanation: 'The := operator is used for short variable declaration with type inference in Go.'
        }
      ],
      Advanced: [
        {
          question: 'What is a goroutine in Go?',
          options: ['Function', 'Lightweight thread', 'Data structure', 'Package'],
          correctAnswer: 1,
          explanation: 'A goroutine is a lightweight thread managed by the Go runtime, enabling concurrent execution.'
        }
      ]
    }
  },
  Rust: {
    Syntax: {
      Beginner: [
        {
          question: 'How do you declare an immutable variable in Rust?',
          options: ['var x = 5', 'let x = 5', 'const x = 5', 'immutable x = 5'],
          correctAnswer: 1,
          explanation: 'In Rust, let declares an immutable variable by default: let x = 5.'
        }
      ],
      Intermediate: [
        {
          question: 'What does the mut keyword do in Rust?',
          options: ['Makes variable mutable', 'Defines method', 'Creates module', 'Imports library'],
          correctAnswer: 0,
          explanation: 'The mut keyword makes a variable mutable in Rust: let mut x = 5 allows x to be changed.'
        }
      ],
      Advanced: [
        {
          question: 'What is ownership in Rust?',
          options: ['Access control', 'Memory management system', 'Type system', 'Error handling'],
          correctAnswer: 1,
          explanation: 'Ownership is Rust\'s unique memory management system that ensures memory safety without garbage collection.'
        }
      ]
    }
  }
};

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

  // State to track if using fallback questions
  const [usingFallback, setUsingFallback] = useState(false);
  const [fallbackIndex, setFallbackIndex] = useState(0);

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

  // Get fallback question from static bank
  const getFallbackQuestion = (): Question | null => {
    const langQuestions = fallbackQuestions[language];
    if (!langQuestions) {
      console.log(`No questions for language: ${language}`);
      return null;
    }

    const contextQuestions = langQuestions[context];
    if (!contextQuestions) {
      console.log(`No questions for context: ${context}`);
      return null;
    }

    const difficultyQuestions = contextQuestions[difficulty];
    if (!difficultyQuestions || difficultyQuestions.length === 0) {
      console.log(`No questions for difficulty: ${difficulty}`);
      return null;
    }

    // Get next question in sequence (cycles through available questions)
    const questionIndex = fallbackIndex % difficultyQuestions.length;
    const question = difficultyQuestions[questionIndex];
    setFallbackIndex(fallbackIndex + 1);
    
    console.log(`Returning fallback question ${questionIndex + 1} of ${difficultyQuestions.length}`);
    return question;
  };

  // Generate question using Gemini API with fallback
  const generateQuestion = async (): Promise<Question | null> => {
    setLoadingQuestion(true);
    
    // If already using fallback, continue with fallback
    if (usingFallback) {
      const fallbackQuestion = getFallbackQuestion();
      setLoadingQuestion(false);
      return fallbackQuestion;
    }

    try {
      const previousQuestions = answers.map(a => a.question);
      
      console.log('🚀 Calling edge function with:', { language, context, difficulty });
      console.log('🔑 Supabase client auth status:', await supabase.auth.getSession());
      
      // Use anon key to bypass JWT verification issues
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      const { data, error } = await supabase.functions.invoke('generate-quiz-question', {
        body: {
          language,
          context,
          difficulty,
          previousQuestions
        },
        headers: {
          Authorization: `Bearer ${anonKey}`
        }
      });

      console.log('📦 Edge function response:', { data, error });

      if (error) {
        const errorMsg = await error?.context?.text();
        console.error('❌ Edge function error:', errorMsg || error?.message);
        console.error('❌ Full error object:', JSON.stringify(error, null, 2));
        
        // Switch to fallback mode
        console.log('Switching to fallback questions...');
        setUsingFallback(true);
        toast.error('API Error - Using offline questions', {
          description: errorMsg || error?.message || 'Edge function returned an error',
          duration: 5000
        });
        
        const fallbackQuestion = getFallbackQuestion();
        setLoadingQuestion(false);
        return fallbackQuestion;
      }

      if (!data?.success || !data?.question) {
        // Switch to fallback mode
        console.log('⚠️ Invalid API response, switching to fallback...');
        console.log('⚠️ Received data:', JSON.stringify(data, null, 2));
        setUsingFallback(true);
        toast.error('Invalid API Response - Using offline questions', {
          description: 'Edge function returned invalid data format',
          duration: 5000
        });
        
        const fallbackQuestion = getFallbackQuestion();
        setLoadingQuestion(false);
        return fallbackQuestion;
      }

      // Check if question came from cache
      if (data.fromCache) {
        console.log('✅ Using cached question');
        
        if (data.rateLimitHit) {
          toast.info('Using Cached Question', {
            description: 'API rate limit reached. Using offline question bank.',
            duration: 4000
          });
        } else {
          // Don't show toast for normal cache usage - it's expected behavior
          console.log('📦 Question loaded from cache (normal operation)');
        }
      } else {
        console.log('✅ Successfully generated fresh question from API');
      }

      setLoadingQuestion(false);
      return data.question as Question;
    } catch (error) {
      console.error('Error generating question:', error);
      
      // Switch to fallback mode
      setUsingFallback(true);
      toast.info('Using offline questions', {
        description: 'Network error - using local question bank',
        duration: 5000
      });
      
      const fallbackQuestion = getFallbackQuestion();
      setLoadingQuestion(false);
      return fallbackQuestion;
    }
  };

  const handleStartQuiz = async () => {
    if (!language || !context || !difficulty) {
      toast.error('Please select all preferences before starting');
      return;
    }

    // Prevent multiple simultaneous starts
    if (loadingQuestion) {
      return;
    }
    
    setQuizStarted(true);
    setQuestionCount(1);
    
    const question = await generateQuestion();
    if (question) {
      setCurrentQuestion(question);
      if (!usingFallback) {
        toast.success('Quiz started! Good luck! 🎯');
      }
    } else {
      setQuizStarted(false);
      
      // Check if fallback questions are available for this combination
      const hasFallbackQuestions = 
        fallbackQuestions[language]?.[context]?.[difficulty]?.length > 0;
      
      if (!hasFallbackQuestions) {
        toast.error('No questions available for this combination', {
          description: 'Add GEMINI_API_KEY to enable all language/context combinations with unlimited questions'
        });
      } else {
        toast.error('Failed to start quiz. Please try again.');
      }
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
    setUsingFallback(false);
    setFallbackIndex(0);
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
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <Badge variant="outline">{language}</Badge>
              <Badge variant="outline">{context}</Badge>
              <Badge variant="outline">{difficulty}</Badge>
              {usingFallback && (
                <Badge variant="secondary" className="bg-orange-100 text-orange-700 border-orange-300">
                  Offline Mode
                </Badge>
              )}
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
