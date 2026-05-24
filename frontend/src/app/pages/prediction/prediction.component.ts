import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { ApiService, PredictionResponse } from '../../services/api.service';

interface CategoryInfo {
  color: string;
  icon: string;
  bg: string;
}

@Component({
  selector: 'app-prediction',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatChipsModule
  ],
  template: `
    <div class="predict-container">
      <div class="page-header">
        <h2><mat-icon>search</mat-icon> News Article Prediction</h2>
        <p>Paste or type a news article below. The model will classify it into one of 5 categories.</p>
      </div>

      <div class="predict-layout">
        <!-- Input Panel -->
        <mat-card class="input-card">
          <mat-card-header>
            <mat-card-title>Input Article</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Enter news article text</mat-label>
              <textarea matInput
                [(ngModel)]="inputText"
                rows="12"
                placeholder="Paste your news article here... (minimum 10 characters)"
                [disabled]="loading">
              </textarea>
              <mat-hint>{{ inputText.length }} characters</mat-hint>
            </mat-form-field>

            <div class="button-row">
              <button mat-raised-button color="primary"
                (click)="predict()"
                [disabled]="inputText.trim().length < 10 || loading"
                class="predict-btn">
                <mat-spinner diameter="20" *ngIf="loading"></mat-spinner>
                <mat-icon *ngIf="!loading">auto_awesome</mat-icon>
                {{ loading ? 'Classifying...' : 'Classify Article' }}
              </button>
              <button mat-stroked-button (click)="clear()" [disabled]="loading">
                <mat-icon>clear</mat-icon> Clear
              </button>
            </div>

            <!-- Sample Articles -->
            <div class="samples">
              <p class="samples-label">Quick test samples:</p>
              <div class="sample-btns">
                <button mat-stroked-button *ngFor="let s of samples"
                  (click)="loadSample(s.text)" [disabled]="loading"
                  [class]="'sample-' + s.cat">
                  <mat-icon>{{ getCategoryInfo(s.cat).icon }}</mat-icon> {{ s.cat }}
                </button>
              </div>
            </div>

            <div class="error-box" *ngIf="error">
              <mat-icon>error</mat-icon> {{ error }}
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Result Panel -->
        <div class="result-panel">
          <mat-card class="result-card" *ngIf="result" [style.border-color]="getCategoryInfo(result.category).color">
            <mat-card-content>
              <div class="result-icon" [style.background]="getCategoryInfo(result.category).bg">
                <mat-icon [style.color]="getCategoryInfo(result.category).color">
                  {{ getCategoryInfo(result.category).icon }}
                </mat-icon>
              </div>
              <div class="result-category" [style.color]="getCategoryInfo(result.category).color">
                {{ result.category }}
              </div>
              <div class="result-label">Predicted Category</div>

              <div class="confidence-section">
                <div class="conf-header">
                  <span>Confidence</span>
                  <strong>{{ result.confidence }}%</strong>
                </div>
                <div class="conf-bar-bg">
                  <div class="conf-bar-fill"
                    [style.width.%]="result.confidence"
                    [style.background]="getCategoryInfo(result.category).color">
                  </div>
                </div>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- All Probabilities -->
          <mat-card class="probs-card" *ngIf="result">
            <mat-card-header>
              <mat-card-title>All Category Scores</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="prob-row" *ngFor="let entry of getProbEntries()">
                <div class="prob-name">
                  <mat-icon [style.color]="getCategoryInfo(entry.key).color">
                    {{ getCategoryInfo(entry.key).icon }}
                  </mat-icon>
                  <span>{{ capitalize(entry.key) }}</span>
                </div>
                <div class="prob-bar-bg">
                  <div class="prob-bar-fill"
                    [style.width.%]="entry.val"
                    [style.background]="getCategoryInfo(entry.key).color">
                  </div>
                </div>
                <span class="prob-val">{{ entry.val }}%</span>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Placeholder -->
          <mat-card class="placeholder-card" *ngIf="!result && !loading">
            <mat-card-content>
              <mat-icon class="placeholder-icon">psychology</mat-icon>
              <p>Enter a news article and click <strong>Classify</strong> to see the prediction.</p>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .predict-container { max-width: 1100px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h2 { display: flex; align-items: center; gap: 8px; font-size: 1.5rem; margin: 0 0 8px; }
    .page-header p { color: #666; margin: 0; }
    .predict-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: start; }
    .full-width { width: 100%; }
    .button-row { display: flex; gap: 12px; margin: 8px 0 20px; align-items: center; }
    .predict-btn { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 24px; }
    .samples { margin-top: 8px; }
    .samples-label { font-size: 0.85rem; color: #666; margin: 0 0 8px; }
    .sample-btns { display: flex; flex-wrap: wrap; gap: 8px; }
    .sample-btns button { display: flex; align-items: center; gap: 4px; font-size: 0.8rem; }
    .error-box { display: flex; align-items: center; gap: 8px; color: #C62828; background: #FFEBEE; padding: 12px; border-radius: 8px; margin-top: 12px; }

    /* Result */
    .result-card { border-top: 4px solid; border-radius: 12px !important; text-align: center; }
    .result-icon { width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 16px auto 12px; }
    .result-icon mat-icon { font-size: 2.5rem; width: 2.5rem; height: 2.5rem; }
    .result-category { font-size: 2rem; font-weight: 700; margin-bottom: 4px; }
    .result-label { color: #666; font-size: 0.9rem; margin-bottom: 24px; }
    .confidence-section { padding: 0 8px 8px; }
    .conf-header { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.9rem; }
    .conf-bar-bg { background: #E0E0E0; border-radius: 8px; height: 12px; overflow: hidden; }
    .conf-bar-fill { height: 100%; border-radius: 8px; transition: width 0.6s ease; }

    /* Probs */
    .probs-card { margin-top: 16px; }
    .prob-row { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
    .prob-name { display: flex; align-items: center; gap: 6px; min-width: 130px; font-size: 0.9rem; }
    .prob-name mat-icon { font-size: 18px; width: 18px; height: 18px; }
    .prob-bar-bg { flex: 1; background: #E0E0E0; border-radius: 6px; height: 10px; overflow: hidden; }
    .prob-bar-fill { height: 100%; border-radius: 6px; transition: width 0.5s ease; min-width: 2px; }
    .prob-val { min-width: 48px; text-align: right; font-size: 0.85rem; font-weight: 500; color: #333; }

    /* Placeholder */
    .placeholder-card mat-card-content { text-align: center; padding: 48px 24px; }
    .placeholder-icon { font-size: 4rem; width: 4rem; height: 4rem; color: #BDBDBD; margin-bottom: 16px; }
    .placeholder-card p { color: #9E9E9E; font-size: 1rem; }

    @media (max-width: 768px) {
      .predict-layout { grid-template-columns: 1fr; }
    }
  `]
})
export class PredictionComponent {
  inputText = '';
  loading = false;
  result: PredictionResponse | null = null;
  error = '';

  samples = [
    { cat: 'Politics',      text: 'The prime minister announced sweeping reforms to the healthcare system following months of parliamentary debate and opposition.' },
    { cat: 'Sport',         text: 'The football team secured the championship title after a dramatic last-minute winner in a thrilling season finale match.' },
    { cat: 'Tech',          text: 'The technology giant unveiled its latest smartphone featuring breakthrough camera technology and significantly longer battery life.' },
    { cat: 'Business',      text: 'The stock market experienced significant volatility today as investors reacted to new inflation data released by the government.' },
    { cat: 'Entertainment', text: 'The blockbuster film shattered box office records in its opening weekend attracting millions of viewers across multiple continents.' },
  ];

  private catInfo: Record<string, CategoryInfo> = {
    business:      { color: '#1976D2', icon: 'trending_up',       bg: '#E3F2FD' },
    entertainment: { color: '#E53935', icon: 'movie',             bg: '#FFEBEE' },
    politics:      { color: '#7B1FA2', icon: 'account_balance',   bg: '#F3E5F5' },
    sport:         { color: '#388E3C', icon: 'sports_soccer',     bg: '#E8F5E9' },
    tech:          { color: '#F57C00', icon: 'computer',          bg: '#FFF3E0' },
  };

  constructor(private api: ApiService) {}

  predict() {
    this.loading = true;
    this.error = '';
    this.result = null;
    this.api.predict(this.inputText).subscribe({
      next: (res) => { this.result = res; this.loading = false; },
      error: (err) => {
        this.error = err?.error?.error || 'Server error. Ensure Flask backend is running.';
        this.loading = false;
      }
    });
  }

  clear() {
    this.inputText = '';
    this.result = null;
    this.error = '';
  }

  loadSample(text: string) {
    this.inputText = text;
    this.result = null;
    this.error = '';
  }

  getCategoryInfo(category: string): CategoryInfo {
    return this.catInfo[category?.toLowerCase()] || { color: '#607D8B', icon: 'label', bg: '#ECEFF1' };
  }

  capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }

  getProbEntries() {
    if (!this.result?.all_probabilities) return [];
    return Object.entries(this.result.all_probabilities)
      .map(([key, val]) => ({ key, val }))
      .sort((a, b) => b.val - a.val);
  }
}
