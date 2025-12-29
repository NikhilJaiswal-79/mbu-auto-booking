import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/db/supabase';

export default function ApiTestPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const testEdgeFunction = async () => {
    setLoading(true);
    setResult(null);

    try {
      console.log('Testing edge function...');
      
      const { data, error } = await supabase.functions.invoke('generate-quiz-question', {
        body: {
          language: 'Python',
          context: 'Data Structures',
          difficulty: 'Beginner',
          previousQuestions: []
        }
      });

      console.log('Response:', { data, error });

      if (error) {
        const errorText = await error?.context?.text();
        setResult({
          success: false,
          error: error.message,
          errorDetails: errorText,
          fullError: JSON.stringify(error, null, 2)
        });
      } else {
        setResult({
          success: true,
          data: data
        });
      }
    } catch (err: any) {
      console.error('Catch error:', err);
      setResult({
        success: false,
        catchError: err.message,
        fullError: JSON.stringify(err, null, 2)
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Edge Function API Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={testEdgeFunction} disabled={loading}>
            {loading ? 'Testing...' : 'Test Edge Function'}
          </Button>

          {result && (
            <div className="mt-4">
              <h3 className="font-bold mb-2">
                Result: {result.success ? '✅ SUCCESS' : '❌ FAILED'}
              </h3>
              <pre className="bg-muted p-4 rounded-lg overflow-auto text-sm">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}

          <div className="mt-6 p-4 bg-muted rounded-lg">
            <h4 className="font-bold mb-2">Instructions:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Open browser console (F12)</li>
              <li>Click "Test Edge Function" button</li>
              <li>Check the result displayed below</li>
              <li>Check console logs for detailed information</li>
              <li>Take a screenshot and share with developer</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
