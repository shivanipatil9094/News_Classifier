import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    <div class="home-container">

      <!-- Hero -->
      <mat-card class="hero-card">
        <mat-card-content>
          <div class="hero-content">
            <div class="hero-text">
              <h1 class="hero-title">
                <mat-icon class="title-icon">article</mat-icon>
                News Category Classification System
              </h1>
              <p class="hero-subtitle">
                A traditional NLP pipeline that classifies news articles into 5 BBC categories
                using <strong>NLTK</strong>, <strong>TF-IDF</strong>, and <strong>Logistic Regression</strong>.
              </p>
              <div class="category-chips">
                <span *ngFor="let cat of categories" class="cat-chip" [class]="'chip-' + cat.toLowerCase()">
                  <mat-icon>{{ cat.icon }}</mat-icon> {{ cat.name }}
                </span>
              </div>
              <div class="hero-actions">
                <a mat-raised-button color="primary" routerLink="/predict">
                  <mat-icon>search</mat-icon> Try Prediction
                </a>
                <a mat-stroked-button routerLink="/performance">
                  <mat-icon>bar_chart</mat-icon> View Performance
                </a>
              </div>
            </div>
            <div class="hero-stats">
              <div class="stat-box" *ngFor="let stat of stats">
                <span class="stat-value">{{ stat.value }}</span>
                <span class="stat-label">{{ stat.label }}</span>
              </div>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- NLP Pipeline -->
      <mat-card class="pipeline-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>account_tree</mat-icon> NLP Processing Pipeline
          </mat-card-title>
          <mat-card-subtitle>How your text gets transformed into a prediction</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="pipeline">
            <div class="pipeline-step" *ngFor="let step of pipelineSteps; let last = last">
              <div class="step-card" [class]="'step-' + step.color">
                <mat-icon>{{ step.icon }}</mat-icon>
                <div class="step-info">
                  <strong>{{ step.title }}</strong>
                  <span>{{ step.desc }}</span>
                </div>
              </div>
              <mat-icon class="arrow" *ngIf="!last">arrow_forward</mat-icon>
            </div>
          </div>
          <div class="example-box">
            <h4>Example Transformation</h4>
            <div class="example-steps">
              <div class="ex-step" *ngFor="let ex of exampleSteps">
                <span class="ex-label">{{ ex.label }}</span>
                <code class="ex-text">{{ ex.text }}</code>
              </div>
            </div>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Tech Stack -->
      <div class="tech-grid">
        <mat-card class="tech-card" *ngFor="let tech of techStack">
          <mat-card-content>
            <mat-icon class="tech-icon" [style.color]="tech.color">{{ tech.icon }}</mat-icon>
            <h3>{{ tech.name }}</h3>
            <p>{{ tech.desc }}</p>
          </mat-card-content>
        </mat-card>
      </div>

    </div>
  `,
  styles: [`
    .home-container { max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px; }

    /* Hero */
    .hero-card { background: linear-gradient(135deg, #1565C0 0%, #0D47A1 100%); color: white; border-radius: 16px !important; }
    .hero-content { display: grid; grid-template-columns: 1fr auto; gap: 32px; align-items: center; }
    .hero-title { font-size: 1.8rem; font-weight: 700; margin: 0 0 12px; display: flex; align-items: center; gap: 10px; }
    .title-icon { font-size: 2rem; width: 2rem; height: 2rem; }
    .hero-subtitle { font-size: 1rem; opacity: 0.9; margin-bottom: 20px; max-width: 560px; line-height: 1.6; }
    .category-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
    .cat-chip { display: flex; align-items: center; gap: 4px; padding: 6px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 500; background: rgba(255,255,255,0.2); }
    .cat-chip mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .hero-actions { display: flex; gap: 12px; }
    .hero-actions a { color: inherit; }
    .hero-stats { display: flex; flex-direction: column; gap: 16px; }
    .stat-box { background: rgba(255,255,255,0.15); border-radius: 12px; padding: 16px 24px; text-align: center; min-width: 120px; }
    .stat-value { display: block; font-size: 1.8rem; font-weight: 700; }
    .stat-label { display: block; font-size: 0.75rem; opacity: 0.85; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.5px; }

    /* Pipeline */
    .pipeline-card mat-card-title { display: flex; align-items: center; gap: 8px; font-size: 1.2rem; }
    .pipeline { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin: 20px 0; }
    .pipeline-step { display: flex; align-items: center; gap: 8px; }
    .step-card { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-radius: 10px; border-left: 4px solid; min-width: 180px; }
    .step-card mat-icon { font-size: 24px; width: 24px; height: 24px; }
    .step-info { display: flex; flex-direction: column; }
    .step-info strong { font-size: 0.9rem; }
    .step-info span { font-size: 0.75rem; color: #666; margin-top: 2px; }
    .step-blue { background: #E3F2FD; border-color: #1976D2; color: #1565C0; }
    .step-green { background: #E8F5E9; border-color: #388E3C; color: #2E7D32; }
    .step-orange { background: #FFF3E0; border-color: #F57C00; color: #E65100; }
    .step-purple { background: #F3E5F5; border-color: #7B1FA2; color: #6A1B9A; }
    .step-red { background: #FFEBEE; border-color: #C62828; color: #B71C1C; }
    .step-teal { background: #E0F2F1; border-color: #00796B; color: #004D40; }
    .arrow { color: #9E9E9E; }
    .example-box { background: #F8F9FA; border-radius: 10px; padding: 20px; margin-top: 12px; }
    .example-box h4 { margin: 0 0 16px; color: #333; }
    .example-steps { display: flex; flex-direction: column; gap: 10px; }
    .ex-step { display: flex; align-items: baseline; gap: 12px; }
    .ex-label { font-size: 0.8rem; font-weight: 600; color: #1976D2; min-width: 110px; text-transform: uppercase; letter-spacing: 0.3px; }
    code.ex-text { font-family: 'Courier New', monospace; font-size: 0.85rem; color: #333; background: #fff; padding: 4px 8px; border-radius: 4px; border: 1px solid #e0e0e0; }

    /* Tech */
    .tech-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
    .tech-card mat-card-content { text-align: center; padding: 24px 16px; }
    .tech-icon { font-size: 2.5rem; width: 2.5rem; height: 2.5rem; margin-bottom: 12px; }
    .tech-card h3 { margin: 0 0 8px; font-size: 1rem; font-weight: 600; }
    .tech-card p { margin: 0; font-size: 0.85rem; color: #666; line-height: 1.5; }

    @media (max-width: 768px) {
      .hero-content { grid-template-columns: 1fr; }
      .hero-stats { flex-direction: row; justify-content: center; }
      .pipeline { flex-direction: column; align-items: flex-start; }
      .arrow { transform: rotate(90deg); }
    }
  `]
})
export class HomeComponent {
  categories = [
    { name: 'Business',       icon: 'trending_up' },
    { name: 'Entertainment',  icon: 'movie' },
    { name: 'Politics',       icon: 'account_balance' },
    { name: 'Sport',          icon: 'sports_soccer' },
    { name: 'Tech',           icon: 'computer' },
  ];

  stats = [
    { value: '5',    label: 'Categories' },
    { value: 'TF-IDF', label: 'Features' },
    { value: 'LR',   label: 'Classifier' },
  ];

  pipelineSteps = [
    { title: 'Raw Input',        desc: 'News article text',           icon: 'input',      color: 'blue' },
    { title: 'Text Cleaning',    desc: 'Remove noise & normalize',    icon: 'cleaning_services', color: 'green' },
    { title: 'Tokenization',     desc: 'Split into word tokens',      icon: 'segment',    color: 'orange' },
    { title: 'Stop Word Removal',desc: 'Filter function words',       icon: 'filter_list',color: 'purple' },
    { title: 'Lemmatization',    desc: 'Reduce to base form',         icon: 'transform',  color: 'red' },
    { title: 'TF-IDF Vectors',   desc: 'Numerical representation',    icon: 'grid_on',    color: 'teal' },
  ];

  exampleSteps = [
    { label: 'Original',         text: 'The government announced new economic policies affecting millions in 2024!' },
    { label: 'Cleaned',          text: 'the government announced new economic policies affecting millions in' },
    { label: 'Tokenized',        text: '["the", "government", "announced", "new", "economic", "policies", ...]' },
    { label: 'No Stopwords',     text: '["government", "announced", "economic", "policies", "affecting", ...]' },
    { label: 'Lemmatized',       text: '["government", "announce", "economic", "policy", "affect", ...]' },
    { label: 'TF-IDF Feature',   text: 'Sparse vector of 10,000 weighted term frequencies → Logistic Regression' },
  ];

  techStack = [
    { name: 'Python Flask',  icon: 'api',         color: '#4CAF50', desc: 'REST API backend serving ML model predictions' },
    { name: 'NLTK',          icon: 'text_fields', color: '#2196F3', desc: 'Natural language toolkit for text preprocessing' },
    { name: 'Scikit-learn',  icon: 'psychology',  color: '#FF9800', desc: 'TF-IDF vectorizer and logistic regression model' },
    { name: 'Angular 17',    icon: 'web',         color: '#F44336', desc: 'Modern frontend with standalone components' },
    { name: 'Angular Material', icon: 'palette', color: '#9C27B0', desc: 'Material Design UI components and theming' },
    { name: 'Pickle',        icon: 'save',        color: '#607D8B', desc: 'Model serialization for persistence across sessions' },
  ];
}
