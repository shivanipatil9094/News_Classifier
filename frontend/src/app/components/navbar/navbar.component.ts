import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <span class="brand" routerLink="/">
        <mat-icon>article</mat-icon>
        NewsClassifier
      </span>
      <span class="spacer"></span>
      <a mat-button routerLink="/" routerLinkActive="active-link" [routerLinkActiveOptions]="{exact:true}">
        <mat-icon>home</mat-icon> Home
      </a>
      <a mat-button routerLink="/predict" routerLinkActive="active-link">
        <mat-icon>search</mat-icon> Predict
      </a>
      <a mat-button routerLink="/performance" routerLinkActive="active-link">
        <mat-icon>bar_chart</mat-icon> Performance
      </a>
    </mat-toolbar>
  `,
  styles: [`
    .navbar { box-shadow: 0 2px 8px rgba(0,0,0,0.15); position: sticky; top: 0; z-index: 100; }
    .brand { display: flex; align-items: center; gap: 8px; font-size: 1.2rem; font-weight: 700;
             cursor: pointer; letter-spacing: 0.5px; }
    .brand mat-icon { font-size: 1.4rem; }
    .spacer { flex: 1; }
    a { margin-left: 4px; display: flex; align-items: center; gap: 4px; }
    .active-link { background: rgba(255,255,255,0.15); border-radius: 4px; }
  `]
})
export class NavbarComponent {}
