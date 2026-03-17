import { useState } from "react";
import { QuestionList } from "./components/QuestionList";
import { EvaluationDetail } from "./components/EvaluationDetail";

interface Question {
  id: number;
  title: string;
  content: string;
  question: string;
  status: string;
  reason: string;
  userGroup: string;
  subQuestion: string;
  recommendQuestion: string;
  tags: string[];
}

export default function App() {
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);

  return (
    <div>
      <QuestionList onOpenEvaluation={(q) => setSelectedQuestion(q)} />
      {selectedQuestion && (
        <EvaluationDetail
          question={selectedQuestion}
          onClose={() => setSelectedQuestion(null)}
        />
      )}
    </div>
  );
}
