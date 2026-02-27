export type KnowledgeLevel = 'know' | 'partially_know' | 'dont_know';

export interface Question {
    question: string;
    explanation: string;
}

export interface CategorizedQuestion extends Question {
    level: KnowledgeLevel;
}
