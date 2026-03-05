import { requestApi } from './http';

export type GradeCard = {
  _id: string;
  owner:
    | string
    | {
        _id?: string;
        firstName?: string;
        lastName?: string;
        email?: string;
        profileImageUrl?: string;
      };
  title: string;
  setName?: string;
  condition?: string;
  frontImageUrl: string;
  backImageUrl?: string;
  status: 'submitted' | 'in_review' | 'graded';
  score?: number;
  notes?: string;
  aiSummary?: string;
  createdAt?: string;
  updatedAt?: string;
};

type GradeCardResponse = {
  success: boolean;
  message?: string;
  data: GradeCard;
};

type GradeCardsResponse = {
  success: boolean;
  data: GradeCard[];
};

export const gradeCardApi = {
  submit: (
    token: string,
    body: {
      title: string;
      setName?: string;
      condition?: string;
      frontImageUrl: string;
      backImageUrl?: string;
    },
  ) => requestApi<GradeCardResponse>('/grade-cards', { method: 'POST', token, body }),
  listMine: (token: string) => requestApi<GradeCardsResponse>('/grade-cards/me', { method: 'GET', token }),
  listAll: (token: string) => requestApi<GradeCardsResponse>('/grade-cards', { method: 'GET', token }),
  setGrade: (
    token: string,
    cardId: string,
    body: { status?: 'submitted' | 'in_review' | 'graded'; score?: number; notes?: string },
  ) => requestApi<GradeCardResponse>(`/grade-cards/${cardId}/grade`, { method: 'PATCH', token, body }),
  generateAiSummary: (token: string, cardId: string) =>
    requestApi<GradeCardResponse>(`/grade-cards/${cardId}/ai-summary`, { method: 'POST', token }),
  deleteCard: (token: string, cardId: string) =>
    requestApi<{ success: boolean; message: string }>(`/grade-cards/${cardId}`, { method: 'DELETE', token }),
};
