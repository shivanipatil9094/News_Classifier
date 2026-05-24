import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PredictionRequest {
  text: string;
}

export interface PredictionResponse {
  category: string;
  confidence: number;
  all_probabilities: Record<string, number>;
}

export interface MetricsResponse {
  accuracy: number;
  categories: string[];
  classification_report: Record<string, any>;
  confusion_matrix: number[][];
  confusion_matrix_labels: string[];
  train_size: number;
  test_size: number;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = '/api';

  constructor(private http: HttpClient) {}

  predict(text: string): Observable<PredictionResponse> {
    return this.http.post<PredictionResponse>(`${this.base}/predict`, { text });
  }

  getMetrics(): Observable<MetricsResponse> {
    return this.http.get<MetricsResponse>(`${this.base}/metrics`);
  }
}
