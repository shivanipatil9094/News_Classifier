import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ApiService, MetricsResponse } from '../../services/api.service';

@Component({
  selector: 'app-performance',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule, MatTableModule, MatIconModule,
    MatProgressSpinnerModule, MatProgressBarModule
  ],
  template: `
    <div class="perf-container">
      <div class="page-header">
        <h2><mat-icon>bar_chart</mat-icon> Model Performance</h2>
        <p>Evaluation results from Logistic Regression trained on BBC News dataset with TF-IDF features.</p>
      </div>

      <div *ngIf="loading" class="loading-center">
        <mat-spinner></mat-spinner>
        <p>Loading metrics...</p>
      </div>

      <div *ngIf="error" class="error-box">
        <mat-icon>error</mat-icon>
        <div>
          <strong>Could not load metrics.</strong>
          <p>{{ error }}</p>
          <p>Make sure you have run: <code>python train_model.py</code></p>
        </div>
      </div>

      <ng-container *ngIf="metrics && !loading">

        <!-- Top Stats -->
        <div class="stats-grid">
          <mat-card class="stat-card accuracy-card">
            <mat-card-content>
              <mat-icon>verified</mat-icon>
              <div class="stat-val">{{ metrics.accuracy }}%</div>
              <div class="stat-lbl">Overall Accuracy</div>
            </mat-card-content>
          </mat-card>
          <mat-card class="stat-card">
            <mat-card-content>
              <mat-icon>school</mat-icon>
              <div class="stat-val">{{ metrics.train_size }}</div>
              <div class="stat-lbl">Training Articles</div>
            </mat-card-content>
          </mat-card>
          <mat-card class="stat-card">
            <mat-card-content>
              <mat-icon>quiz</mat-icon>
              <div class="stat-val">{{ metrics.test_size }}</div>
              <div class="stat-lbl">Test Articles</div>
            </mat-card-content>
          </mat-card>
          <mat-card class="stat-card">
            <mat-card-content>
              <mat-icon>category</mat-icon>
              <div class="stat-val">{{ metrics.categories.length }}</div>
              <div class="stat-lbl">Categories</div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Classification Report -->
        <mat-card class="report-card">
          <mat-card-header>
            <mat-card-title><mat-icon>assessment</mat-icon> Classification Report</mat-card-title>
            <mat-card-subtitle>Precision, Recall, and F1-Score per category</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="table-wrap">
              <table mat-table [dataSource]="reportRows" class="report-table">
                <ng-container matColumnDef="category">
                  <th mat-header-cell *matHeaderCellDef>Category</th>
                  <td mat-cell *matCellDef="let row">
                    <div class="cat-cell">
                      <span class="cat-dot" [style.background]="getCatColor(row.category)"></span>
                      {{ capitalize(row.category) }}
                    </div>
                  </td>
                </ng-container>
                <ng-container matColumnDef="precision">
                  <th mat-header-cell *matHeaderCellDef>Precision</th>
                  <td mat-cell *matCellDef="let row">
                    <div class="metric-cell">
                      <span [class]="getScoreClass(row.precision)">{{ row.precision }}</span>
                      <div class="mini-bar"><div [style.width.%]="row.precision * 100" [style.background]="getCatColor(row.category)"></div></div>
                    </div>
                  </td>
                </ng-container>
                <ng-container matColumnDef="recall">
                  <th mat-header-cell *matHeaderCellDef>Recall</th>
                  <td mat-cell *matCellDef="let row">
                    <div class="metric-cell">
                      <span [class]="getScoreClass(row.recall)">{{ row.recall }}</span>
                      <div class="mini-bar"><div [style.width.%]="row.recall * 100" [style.background]="getCatColor(row.category)"></div></div>
                    </div>
                  </td>
                </ng-container>
                <ng-container matColumnDef="f1">
                  <th mat-header-cell *matHeaderCellDef>F1-Score</th>
                  <td mat-cell *matCellDef="let row">
                    <div class="metric-cell">
                      <span [class]="getScoreClass(row.f1)">{{ row.f1 }}</span>
                      <div class="mini-bar"><div [style.width.%]="row.f1 * 100" [style.background]="getCatColor(row.category)"></div></div>
                    </div>
                  </td>
                </ng-container>
                <ng-container matColumnDef="support">
                  <th mat-header-cell *matHeaderCellDef>Support</th>
                  <td mat-cell *matCellDef="let row">{{ row.support }}</td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="reportCols"></tr>
                <tr mat-row *matRowDef="let row; columns: reportCols;"></tr>
              </table>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Confusion Matrix -->
        <mat-card class="cm-card">
          <mat-card-header>
            <mat-card-title><mat-icon>grid_on</mat-icon> Confusion Matrix</mat-card-title>
            <mat-card-subtitle>Rows = Actual | Columns = Predicted</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="cm-wrap">
              <table class="cm-table">
                <thead>
                  <tr>
                    <th class="cm-corner">Actual \\ Predicted</th>
                    <th *ngFor="let col of metrics.confusion_matrix_labels" class="cm-header">
                      {{ capitalize(col) }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let row of metrics.confusion_matrix; let i = index">
                    <th class="cm-row-header">{{ capitalize(metrics.confusion_matrix_labels[i]) }}</th>
                    <td *ngFor="let cell of row; let j = index"
                      class="cm-cell"
                      [class.cm-diagonal]="i === j"
                      [style.background]="getCmBackground(cell, i, j)">
                      {{ cell }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="cm-legend">
              <span class="legend-item diagonal-legend">Correct Predictions</span>
              <span class="legend-item error-legend">Misclassifications</span>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Model Info -->
        <mat-card class="info-card">
          <mat-card-header>
            <mat-card-title><mat-icon>info</mat-icon> Model Configuration</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="info-grid">
              <div class="info-item" *ngFor="let item of modelInfo">
                <span class="info-label">{{ item.label }}</span>
                <code class="info-value">{{ item.value }}</code>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

      </ng-container>
    </div>
  `,
  styles: [`
    .perf-container { max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }
    .page-header h2 { display: flex; align-items: center; gap: 8px; font-size: 1.5rem; margin: 0 0 8px; }
    .page-header p { color: #666; margin: 0; }
    .loading-center { text-align: center; padding: 60px; }
    .loading-center p { color: #666; margin-top: 16px; }
    .error-box { display: flex; align-items: flex-start; gap: 12px; background: #FFEBEE; padding: 20px; border-radius: 8px; color: #C62828; }
    .error-box p { margin: 4px 0 0; font-size: 0.9rem; }
    code { background: rgba(0,0,0,0.08); padding: 2px 6px; border-radius: 4px; font-size: 0.9rem; }

    /* Stats */
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    .stat-card mat-card-content { text-align: center; padding: 24px 16px; }
    .stat-card mat-icon { font-size: 2rem; width: 2rem; height: 2rem; color: #1976D2; margin-bottom: 8px; }
    .accuracy-card { border-top: 4px solid #4CAF50; }
    .accuracy-card mat-icon { color: #4CAF50; }
    .stat-val { font-size: 1.8rem; font-weight: 700; color: #333; }
    .stat-lbl { font-size: 0.8rem; color: #666; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.5px; }

    /* Report Table */
    .report-card mat-card-title { display: flex; align-items: center; gap: 8px; }
    .table-wrap { overflow-x: auto; }
    .report-table { width: 100%; }
    .cat-cell { display: flex; align-items: center; gap: 8px; }
    .cat-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
    .metric-cell { display: flex; flex-direction: column; gap: 4px; padding: 4px 0; }
    .mini-bar { background: #E0E0E0; border-radius: 4px; height: 6px; overflow: hidden; }
    .mini-bar div { height: 100%; border-radius: 4px; transition: width 0.4s; }
    .score-high { color: #2E7D32; font-weight: 600; }
    .score-mid  { color: #E65100; font-weight: 600; }
    .score-low  { color: #C62828; font-weight: 600; }

    /* Confusion Matrix */
    .cm-wrap { overflow-x: auto; }
    .cm-table { border-collapse: collapse; min-width: 100%; }
    .cm-table th, .cm-table td { padding: 12px 16px; text-align: center; border: 1px solid #E0E0E0; }
    .cm-corner { background: #F5F5F5; font-weight: 600; font-size: 0.85rem; }
    .cm-header { background: #F5F5F5; font-weight: 600; font-size: 0.85rem; }
    .cm-row-header { background: #F5F5F5; font-weight: 600; text-align: left; font-size: 0.85rem; }
    .cm-cell { font-weight: 500; font-size: 1rem; transition: background 0.3s; }
    .cm-diagonal { font-weight: 700 !important; }
    .cm-legend { display: flex; gap: 24px; margin-top: 12px; font-size: 0.85rem; }
    .legend-item { display: flex; align-items: center; gap: 6px; }
    .legend-item::before { content: ''; width: 16px; height: 16px; border-radius: 4px; display: inline-block; }
    .diagonal-legend::before { background: #C8E6C9; border: 2px solid #388E3C; }
    .error-legend::before { background: #FFCDD2; }

    /* Model Info */
    .info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
    .info-item { display: flex; flex-direction: column; gap: 6px; }
    .info-label { font-size: 0.8rem; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-value { font-size: 0.95rem; color: #333; background: #F5F5F5; padding: 6px 10px; border-radius: 6px; }

    @media (max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 480px) { .stats-grid { grid-template-columns: 1fr; } }
  `]
})
export class PerformanceComponent implements OnInit {
  loading = true;
  error = '';
  metrics: MetricsResponse | null = null;
  reportRows: any[] = [];
  reportCols = ['category', 'precision', 'recall', 'f1', 'support'];

  private catColors: Record<string, string> = {
    business:      '#1976D2',
    entertainment: '#E53935',
    politics:      '#7B1FA2',
    sport:         '#388E3C',
    tech:          '#F57C00',
  };

  modelInfo = [
    { label: 'Algorithm',          value: 'Logistic Regression (multinomial)' },
    { label: 'Feature Extraction', value: 'TF-IDF (max_features=10,000, ngram=(1,2))' },
    { label: 'Train/Test Split',   value: '80% / 20% stratified' },
    { label: 'NLP Framework',      value: 'NLTK (tokenize, stopwords, lemmatize)' },
    { label: 'Solver',             value: 'lbfgs, max_iter=1000, C=1.0' },
    { label: 'Serialization',      value: 'Python pickle (.pkl)' },
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getMetrics().subscribe({
      next: (m) => {
        this.metrics = m;
        this.buildReportRows(m);
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.error || 'Connection refused. Is Flask running on port 5000?';
        this.loading = false;
      }
    });
  }

  buildReportRows(m: MetricsResponse) {
    const report = m.classification_report;
    this.reportRows = m.categories.map(cat => ({
      category:  cat,
      precision: report[cat]?.precision?.toFixed(2) ?? '-',
      recall:    report[cat]?.recall?.toFixed(2) ?? '-',
      f1:        report[cat]['f1-score']?.toFixed(2) ?? '-',
      support:   report[cat]?.support ?? '-',
    }));
  }

  getCatColor(cat: string) { return this.catColors[cat?.toLowerCase()] || '#607D8B'; }

  getScoreClass(val: string): string {
    const n = parseFloat(val);
    if (n >= 0.75) return 'score-high';
    if (n >= 0.50) return 'score-mid';
    return 'score-low';
  }

  getCmBackground(cell: number, i: number, j: number): string {
    if (!this.metrics) return 'transparent';
    const maxVal = Math.max(...this.metrics.confusion_matrix.flat());
    const intensity = maxVal > 0 ? cell / maxVal : 0;
    if (i === j) return `rgba(56,142,60,${Math.max(intensity * 0.7, cell > 0 ? 0.15 : 0)})`;
    if (cell > 0) return `rgba(198,40,40,${intensity * 0.4})`;
    return 'white';
  }

  capitalize(s: string) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
}
