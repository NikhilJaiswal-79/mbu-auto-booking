import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { ArrowLeft, Brain, CheckCircle, XCircle, Trophy, BookOpen } from 'lucide-react';

// Question bank structure
interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  language: string;
  context: string;
  difficulty: string;
}

interface QuizAnswer {
  questionId: string;
  question: string;
  selectedAnswer: number;
  correctAnswer: number;
  isCorrect: boolean;
  explanation: string;
  options: string[];
}

// Sample question bank
const questionBank: Question[] = [
  // Python - Data Structures - Beginner
  {
    id: 'py-ds-b-1',
    question: 'Which data structure uses LIFO (Last In First Out) principle?',
    options: ['Queue', 'Stack', 'Array', 'Linked List'],
    correctAnswer: 1,
    explanation: 'A Stack follows the LIFO principle where the last element added is the first one to be removed, like a stack of plates.',
    language: 'python',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  {
    id: 'py-ds-b-2',
    question: 'What is the time complexity of accessing an element in a list by index?',
    options: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'],
    correctAnswer: 2,
    explanation: 'Accessing an element by index in a list is O(1) because it directly accesses the memory location.',
    language: 'python',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  {
    id: 'py-ds-b-3',
    question: 'Which method is used to add an element to the end of a list in Python?',
    options: ['add()', 'append()', 'insert()', 'push()'],
    correctAnswer: 1,
    explanation: 'The append() method adds an element to the end of a list in Python.',
    language: 'python',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  
  // Python - Algorithms - Beginner
  {
    id: 'py-algo-b-1',
    question: 'What is the time complexity of linear search?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctAnswer: 2,
    explanation: 'Linear search has O(n) time complexity because it may need to check every element in the worst case.',
    language: 'python',
    context: 'algorithms',
    difficulty: 'beginner'
  },
  {
    id: 'py-algo-b-2',
    question: 'Which sorting algorithm is generally the fastest for large datasets?',
    options: ['Bubble Sort', 'Selection Sort', 'Quick Sort', 'Insertion Sort'],
    correctAnswer: 2,
    explanation: 'Quick Sort has an average time complexity of O(n log n) and is generally faster for large datasets.',
    language: 'python',
    context: 'algorithms',
    difficulty: 'beginner'
  },
  
  // JavaScript - Data Structures - Beginner
  {
    id: 'js-ds-b-1',
    question: 'Which method adds an element to the end of an array in JavaScript?',
    options: ['push()', 'pop()', 'shift()', 'unshift()'],
    correctAnswer: 0,
    explanation: 'The push() method adds one or more elements to the end of an array.',
    language: 'javascript',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  {
    id: 'js-ds-b-2',
    question: 'What does the pop() method do in JavaScript?',
    options: ['Adds element to start', 'Removes element from end', 'Removes element from start', 'Adds element to end'],
    correctAnswer: 1,
    explanation: 'The pop() method removes the last element from an array and returns that element.',
    language: 'javascript',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  
  // JavaScript - Syntax - Beginner
  {
    id: 'js-syn-b-1',
    question: 'Which keyword is used to declare a constant in JavaScript?',
    options: ['var', 'let', 'const', 'constant'],
    correctAnswer: 2,
    explanation: 'The const keyword is used to declare constants in JavaScript that cannot be reassigned.',
    language: 'javascript',
    context: 'syntax',
    difficulty: 'beginner'
  },
  {
    id: 'js-syn-b-2',
    question: 'What is the correct way to write a single-line comment in JavaScript?',
    options: ['<!-- comment -->', '/* comment */', '// comment', '# comment'],
    correctAnswer: 2,
    explanation: 'Single-line comments in JavaScript start with //',
    language: 'javascript',
    context: 'syntax',
    difficulty: 'beginner'
  },
  
  // Java - Data Structures - Beginner
  {
    id: 'java-ds-b-1',
    question: 'Which collection class implements a dynamic array in Java?',
    options: ['LinkedList', 'ArrayList', 'HashSet', 'TreeMap'],
    correctAnswer: 1,
    explanation: 'ArrayList implements a dynamic array that can grow as needed.',
    language: 'java',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  {
    id: 'java-ds-b-2',
    question: 'Which interface represents a collection that does not allow duplicate elements?',
    options: ['List', 'Set', 'Map', 'Queue'],
    correctAnswer: 1,
    explanation: 'The Set interface represents a collection that does not allow duplicate elements.',
    language: 'java',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  
  // C++ - Data Structures - Beginner
  {
    id: 'cpp-ds-b-1',
    question: 'Which STL container implements a dynamic array in C++?',
    options: ['array', 'vector', 'list', 'deque'],
    correctAnswer: 1,
    explanation: 'std::vector is a dynamic array that can grow and shrink in size.',
    language: 'cpp',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  {
    id: 'cpp-ds-b-2',
    question: 'What is the time complexity of push_back() in a vector?',
    options: ['O(1) amortized', 'O(n)', 'O(log n)', 'O(n²)'],
    correctAnswer: 0,
    explanation: 'push_back() has O(1) amortized time complexity, though occasional resizing takes O(n).',
    language: 'cpp',
    context: 'data_structures',
    difficulty: 'beginner'
  },
  
  // Python - Intermediate
  {
    id: 'py-ds-i-1',
    question: 'What is the average time complexity of dictionary lookup in Python?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctAnswer: 0,
    explanation: 'Dictionary lookup in Python has O(1) average time complexity due to hash table implementation.',
    language: 'python',
    context: 'data_structures',
    difficulty: 'intermediate'
  },
  {
    id: 'py-algo-i-1',
    question: 'Which algorithm uses divide and conquer strategy?',
    options: ['Bubble Sort', 'Merge Sort', 'Selection Sort', 'Insertion Sort'],
    correctAnswer: 1,
    explanation: 'Merge Sort uses divide and conquer by dividing the array into halves, sorting them, and merging.',
    language: 'python',
    context: 'algorithms',
    difficulty: 'intermediate'
  },
  
  // JavaScript - Intermediate
  {
    id: 'js-ds-i-1',
    question: 'What does the map() method return?',
    options: ['Modified original array', 'New array', 'Boolean', 'Undefined'],
    correctAnswer: 1,
    explanation: 'The map() method creates a new array with the results of calling a function on every element.',
    language: 'javascript',
    context: 'data_structures',
    difficulty: 'intermediate'
  },
  {
    id: 'js-syn-i-1',
    question: 'What is a closure in JavaScript?',
    options: ['A loop', 'A function with access to outer scope', 'A class', 'An object'],
    correctAnswer: 1,
    explanation: 'A closure is a function that has access to variables in its outer (enclosing) scope.',
    language: 'javascript',
    context: 'syntax',
    difficulty: 'intermediate'
  },
  
  // Advanced questions
  {
    id: 'py-ds-a-1',
    question: 'What is the space complexity of merge sort?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
    correctAnswer: 2,
    explanation: 'Merge sort requires O(n) extra space for the temporary arrays used during merging.',
    language: 'python',
    context: 'algorithms',
    difficulty: 'advanced'
  },
  {
    id: 'js-ds-a-1',
    question: 'What is the time complexity of finding an element in a balanced BST?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctAnswer: 1,
    explanation: 'In a balanced Binary Search Tree, search operations take O(log n) time.',
    language: 'javascript',
    context: 'data_structures',
    difficulty: 'advanced'
  },
];

export default function QuizPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  
  // Preference states
  const [language, setLanguage] = useState<string>('');
  const [context, setContext] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('');
  
  // Quiz states
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizEnded, setQuizEnded] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [showReview, setShowReview] = useState(false);

  // Filter questions based on preferences
  const filterQuestions = () => {
    const filtered = questionBank.filter(q => 
      q.language === language && 
      q.context === context && 
      q.difficulty === difficulty
    );
    
    if (filtered.length === 0) {
      toast.error('No questions available for selected preferences. Try different options.');
      return false;
    }
    
    setFilteredQuestions(filtered);
    return true;
  };

  const handleStartQuiz = () => {
    if (!language || !context || !difficulty) {
      toast.error('Please select all preferences before starting');
      return;
    }
    
    if (filterQuestions()) {
      setQuizStarted(true);
      setCurrentQuestionIndex(0);
      setAnswers([]);
      toast.success('Quiz started! Good luck! 🎯');
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) {
      toast.error('Please select an answer');
      return;
    }

    const currentQuestion = filteredQuestions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    const answer: QuizAnswer = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      selectedAnswer,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect,
      explanation: currentQuestion.explanation,
      options: currentQuestion.options,
    };

    setAnswers([...answers, answer]);
    setSelectedAnswer(null);

    // Move to next question or end quiz
    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      toast.success(isCorrect ? 'Correct! ✅' : 'Incorrect ❌');
    } else {
      setQuizEnded(true);
      toast.success('Quiz completed! 🎉');
    }
  };

  const handleEndQuiz = () => {
    if (answers.length === 0) {
      toast.error('Answer at least one question before ending');
      return;
    }
    setQuizEnded(true);
    toast.info('Quiz ended');
  };

  const handleRestartQuiz = () => {
    setQuizStarted(false);
    setQuizEnded(false);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setAnswers([]);
    setFilteredQuestions([]);
    setShowReview(false);
  };

  const calculateScore = () => {
    const correct = answers.filter(a => a.isCorrect).length;
    return { correct, total: answers.length };
  };

  const incorrectAnswers = answers.filter(a => !a.isCorrect);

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
                      <SelectItem value="python">🐍 Python</SelectItem>
                      <SelectItem value="javascript">⚡ JavaScript</SelectItem>
                      <SelectItem value="java">☕ Java</SelectItem>
                      <SelectItem value="cpp">⚙️ C++</SelectItem>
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
                      <SelectItem value="data_structures">📊 Data Structures</SelectItem>
                      <SelectItem value="algorithms">🔄 Algorithms</SelectItem>
                      <SelectItem value="syntax">📝 Syntax</SelectItem>
                      <SelectItem value="web_development">🌐 Web Development</SelectItem>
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
                      <SelectItem value="beginner">🌱 Beginner</SelectItem>
                      <SelectItem value="intermediate">🌿 Intermediate</SelectItem>
                      <SelectItem value="advanced">🌳 Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button 
                onClick={handleStartQuiz}
                disabled={!language || !context || !difficulty}
                className="w-full bg-purple-500 hover:bg-purple-600"
                size="lg"
              >
                <Brain className="mr-2 h-5 w-5" />
                Start Quiz
              </Button>

              <div className="text-sm text-muted-foreground text-center">
                <p>💡 Tip: The quiz will continue until you end it or complete your journey</p>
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
                <Progress value={percentage} className="h-3 mb-4" />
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
                  onClick={() => setShowReview(!showReview)}
                  variant="outline"
                  className="flex-1"
                >
                  <BookOpen className="mr-2 h-4 w-4" />
                  {showReview ? 'Hide Review' : 'Review All Questions'}
                </Button>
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

          {/* Incorrect Answers Section */}
          {incorrectAnswers.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-red-600">Incorrect Answers Review</CardTitle>
                <CardDescription>Learn from your mistakes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {incorrectAnswers.map((answer, index) => (
                  <Card key={answer.questionId} className="border-red-200 dark:border-red-800">
                    <CardContent className="pt-4">
                      <div className="mb-3">
                        <Badge variant="destructive" className="mb-2">
                          Question {answers.findIndex(a => a.questionId === answer.questionId) + 1}
                        </Badge>
                        <p className="font-semibold text-lg">{answer.question}</p>
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-start gap-2">
                          <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-red-600">Your Answer:</p>
                            <p className="text-sm">{answer.options[answer.selectedAnswer]}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-start gap-2">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-medium text-green-600">Correct Answer:</p>
                            <p className="text-sm">{answer.options[answer.correctAnswer]}</p>
                          </div>
                        </div>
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
          )}

          {/* All Questions Review */}
          {showReview && (
            <Card>
              <CardHeader>
                <CardTitle>All Questions Review</CardTitle>
                <CardDescription>Complete overview of your quiz</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {answers.map((answer, index) => (
                  <Card 
                    key={answer.questionId} 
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
          )}
        </div>
      </div>
    );
  }

  // Quiz Screen
  const currentQuestion = filteredQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / filteredQuestions.length) * 100;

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
                Question {currentQuestionIndex + 1} of {filteredQuestions.length}
              </span>
              <span className="text-sm text-muted-foreground">
                {answers.length} answered
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="outline">{language.toUpperCase()}</Badge>
              <Badge variant="outline">{context.replace('_', ' ').toUpperCase()}</Badge>
              <Badge variant="outline">{difficulty.toUpperCase()}</Badge>
            </div>
            <CardTitle className="text-2xl">{currentQuestion.question}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 mb-6">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    selectedAnswer === index
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20'
                      : 'border-border hover:border-purple-300 hover:bg-purple-50/50 dark:hover:bg-purple-950/10'
                  }`}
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
              disabled={selectedAnswer === null}
              className="w-full bg-purple-500 hover:bg-purple-600"
              size="lg"
            >
              {currentQuestionIndex < filteredQuestions.length - 1 ? 'Submit & Next' : 'Submit & Finish'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
