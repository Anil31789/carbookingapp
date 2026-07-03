import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatRippleModule } from '@angular/material/core';

@Component({
  selector: 'app-legal-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatExpansionModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    MatSnackBarModule,
    MatRippleModule
  ],
  template: `
    <div class="legal-detail-page fade-in">
      <!-- Sticky Navigation Header with Back Button -->
      <header class="legal-header glass-panel">
        <button mat-icon-button (click)="goBack()" class="back-btn" aria-label="Go back to profile">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h3 class="page-title">{{ getTitle() }}</h3>
      </header>

      <main class="legal-content">
        
        <!-- MODULE 1: TERMS & CONDITIONS -->
        <ng-container *ngIf="type === 'terms'">
          <div class="terms-container slide-up">
            <div class="intro-card glass-panel">
              <mat-icon class="intro-icon text-primary">gavel</mat-icon>
              <h4>HighwayPool Terms of Service</h4>
              <p class="last-updated">Last Updated: July 2026</p>
              <p class="intro-text">
                Please read these terms carefully before using our platform. By accessing or using HighwayPool, you agree to comply with and be bound by these Terms & Conditions.
              </p>
            </div>

            <mat-accordion class="legal-accordion" multi="false">
              <mat-expansion-panel expanded="true" class="glass-panel">
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <mat-icon class="panel-icon text-primary">devices</mat-icon>
                    1. Technology Platform
                  </mat-panel-title>
                </mat-expansion-panel-header>
                <p>
                  HighwayPool is solely a technology platform connecting drivers and passengers. We facilitate the matching of routes and trip details, but do not provide transport services directly.
                </p>
              </mat-expansion-panel>

              <mat-expansion-panel class="glass-panel">
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <mat-icon class="panel-icon text-primary">groups</mat-icon>
                    2. Driver Status
                  </mat-panel-title>
                </mat-expansion-panel-header>
                <p>
                  Drivers listing trips on the platform are independent users and private individuals. They are not employees, contractors, agents, or representatives of HighwayPool.
                </p>
              </mat-expansion-panel>

              <mat-expansion-panel class="glass-panel">
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <mat-icon class="panel-icon text-primary">security</mat-icon>
                    3. Conduct & Safety Responsibility
                  </mat-panel-title>
                </mat-expansion-panel-header>
                <p>
                  Drivers and passengers are solely responsible for their conduct, payments, personal safety, and full compliance with local rules, laws, and regulations.
                </p>
              </mat-expansion-panel>

              <mat-expansion-panel class="glass-panel">
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <mat-icon class="panel-icon text-primary">payments</mat-icon>
                    4. Direct Cost Sharing Payments
                  </mat-panel-title>
                </mat-expansion-panel-header>
                <p>
                  Payments are made directly between passengers and drivers (via Cash or UPI). HighwayPool is not involved in cash transactions, does not collect ride commissions, and is not responsible for routing or collecting payments.
                </p>
              </mat-expansion-panel>

              <mat-expansion-panel class="glass-panel">
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <mat-icon class="panel-icon text-danger">report_problem</mat-icon>
                    5. Liability Disclaimer
                  </mat-panel-title>
                </mat-expansion-panel-header>
                <p>
                  HighwayPool is not responsible or liable for any accidents, travel delays, disputes, lost or damaged belongings, payment arguments, or vehicle mechanical and safety conditions.
                </p>
              </mat-expansion-panel>

              <mat-expansion-panel class="glass-panel">
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <mat-icon class="panel-icon text-primary">badge</mat-icon>
                    6. Verification Guidelines
                  </mat-panel-title>
                </mat-expansion-panel-header>
                <p>
                  Users must verify ride details, vehicle registration numbers, and member identities before boarding or starting any travel. Always match the driver credentials shown in the app.
                </p>
              </mat-expansion-panel>

              <mat-expansion-panel class="glass-panel">
                <mat-expansion-panel-header>
                  <mat-panel-title>
                    <mat-icon class="panel-icon text-primary">traffic</mat-icon>
                    7. Compliance & Traffic Laws
                  </mat-panel-title>
                </mat-expansion-panel-header>
                <p>
                  Users must comply with all applicable traffic rules, speed regulations, seatbelt laws, and safety compliance checks. The transport of illegal goods, weapons, or prohibited substances is strictly forbidden on all rides.
                </p>
              </mat-expansion-panel>
            </mat-accordion>
          </div>
        </ng-container>

        <!-- MODULE 2: PRIVACY POLICY -->
        <ng-container *ngIf="type === 'privacy'">
          <div class="privacy-container slide-up">
            <div class="intro-card glass-panel">
              <mat-icon class="intro-icon text-primary">security</mat-icon>
              <h4>Privacy & Data Protection</h4>
              <p class="last-updated">Last Updated: July 2026</p>
              <p class="intro-text">
                Your privacy is paramount. This policy documents how we collect, store, secure, and manage your information when you share rides with HighwayPool.
              </p>
            </div>

            <div class="privacy-cards">
              <mat-card class="legal-card glass-panel">
                <mat-card-header>
                  <mat-card-title>
                    <mat-icon class="card-icon text-primary">assignment_ind</mat-icon>
                    Data Collection
                  </mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <p>
                    We collect essential information to ensure platform security:
                  </p>
                  <ul>
                    <li><strong>Account Details:</strong> Name, phone number, and email address for account creation and login.</li>
                    <li><strong>Driver Info:</strong> Driving License numbers for drivers registering to offer ride shares.</li>
                    <li><strong>Ride Logs:</strong> Origin, destination, timings, and co-rider history to display current and past trips.</li>
                  </ul>
                </mat-card-content>
              </mat-card>

              <mat-card class="legal-card glass-panel">
                <mat-card-header>
                  <mat-card-title>
                    <mat-icon class="card-icon text-primary">save</mat-icon>
                    Data Storage & Encryption
                  </mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <p>
                    All personal data is encrypted in transit using SSL/TLS protocols and stored securely in databases protected by firewall systems. We do not sell, rent, or trade your data to marketing services or third-party brokers.
                  </p>
                </mat-card-content>
              </mat-card>

              <mat-card class="legal-card glass-panel">
                <mat-card-header>
                  <mat-card-title>
                    <mat-icon class="card-icon text-primary">delete_forever</mat-icon>
                    Data Retention & Erasure
                  </mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <p>
                    We maintain user profile data as long as your account remains active. If an account is inactive for a consecutive period of 24 months, personal data is archived, anonymized, or securely deleted.
                  </p>
                  <p>
                    <strong>Your Right to Deletion:</strong> You have the absolute right to delete your profile and account at any time. Doing so immediately queues all your identity markers, driving credentials, and personal logs for permanent removal from our operational databases. You may request account deletion through the app or by writing to us at <span class="email-link">privacy&#64;highwaypool.com</span>.
                  </p>
                </mat-card-content>
              </mat-card>
            </div>
          </div>
        </ng-container>

        <!-- MODULE 3: COMMUNITY GUIDELINES -->
        <ng-container *ngIf="type === 'guidelines'">
          <div class="guidelines-container slide-up">
            <div class="intro-card glass-panel">
              <mat-icon class="intro-icon text-secondary">handshake</mat-icon>
              <h4>Community Standards</h4>
              <p class="last-updated">How We Share the Road</p>
              <p class="intro-text">
                To keep HighwayPool reliable, pleasant, and safe for everyone, we require all passengers and drivers to agree to these fundamental community standards.
              </p>
            </div>

            <div class="guidelines-list">
              <div class="guideline-item glass-panel">
                <div class="guideline-badge text-primary">
                  <mat-icon>favorite</mat-icon>
                </div>
                <div class="guideline-text">
                  <h5>Respect All Users</h5>
                  <p>Mutual respect is non-negotiable. Treat co-riders, passengers, and drivers with kindness and courtesy. Abusive behavior, discrimination, or harassment is strictly prohibited.</p>
                </div>
              </div>

              <div class="guideline-item glass-panel">
                <div class="guideline-badge text-danger">
                  <mat-icon>block</mat-icon>
                </div>
                <div class="guideline-text">
                  <h5>No Fake Bookings</h5>
                  <p>Do not book rides unless you truly plan to travel. Fake bookings waste fuel, take away spots from passengers in need, and hurt driver trust. Cancel early if your plans change.</p>
                </div>
              </div>

              <div class="guideline-item glass-panel">
                <div class="guideline-badge text-primary">
                  <mat-icon>schedule</mat-icon>
                </div>
                <div class="guideline-text">
                  <h5>Be Punctual</h5>
                  <p>Time is valuable. Arrive at the designated pickup point 5-10 minutes prior to departure. Drivers should keep riders updated if highway conditions cause minor delays.</p>
                </div>
              </div>

              <div class="guideline-item glass-panel">
                <div class="guideline-badge text-primary">
                  <mat-icon>gavel</mat-icon>
                </div>
                <div class="guideline-text">
                  <h5>No Abusive or Illegal Activities</h5>
                  <p>No illegal activities, transport of controlled substances, or hazardous materials are allowed. Violation leads to immediate, permanent platform bans and referral to law enforcement.</p>
                </div>
              </div>

              <div class="guideline-item glass-panel">
                <div class="guideline-badge text-secondary">
                  <mat-icon>speed</mat-icon>
                </div>
                <div class="guideline-text">
                  <h5>Follow Traffic Laws</h5>
                  <p>Drivers must possess a valid license and drive responsibly. Speed limits, seatbelt use, local road markings, and general traffic safety measures must be followed strictly.</p>
                </div>
              </div>
            </div>
          </div>
        </ng-container>

        <!-- MODULE 4: ABOUT HIGHWAYPOOL -->
        <ng-container *ngIf="type === 'about'">
          <div class="about-container slide-up">
            <div class="about-hero glass-panel">
              <mat-icon class="hero-icon text-primary">directions_car</mat-icon>
              <h4>About HighwayPool</h4>
              <p class="tagline">Affordable Highway Carpooling</p>
            </div>

            <mat-card class="about-card glass-panel">
              <mat-card-header>
                <mat-card-title>
                  <mat-icon class="card-icon text-secondary">eco</mat-icon>
                  Our Mission
                </mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <p>
                  HighwayPool was founded with a clear, eco-friendly goal: <strong>connecting cities, sharing trips, and reducing travel costs.</strong> 
                </p>
                <p>
                  Millions of passenger cars drive empty seats between major urban hubs every day. By pooling trips together, we:
                </p>
                <ul class="stats-list">
                  <li>
                    <mat-icon class="stat-icon">currency_rupee</mat-icon>
                    <span><strong>Save Fuel Expenses:</strong> Share cost directly among riders to reduce fuel bills.</span>
                  </li>
                  <li>
                    <mat-icon class="stat-icon">forest</mat-icon>
                    <span><strong>Reduce Carbon Footprint:</strong> Fewer cars on highways mean cleaner air and lower CO2 emissions.</span>
                  </li>
                  <li>
                    <mat-icon class="stat-icon">traffic</mat-icon>
                    <span><strong>Ease Highway Congestion:</strong> Maximize car occupancy to reduce traffic delays and toll plaza queues.</span>
                  </li>
                </ul>
              </mat-card-content>
            </mat-card>

            <mat-card class="about-card glass-panel">
              <mat-card-header>
                <mat-card-title>
                  <mat-icon class="card-icon text-primary">help_outline</mat-icon>
                  How it Works
                </mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <p>
                  Drivers create trip listings specifying their origin, destination, vehicle details, departure time, and cost per seat. Passengers searching for the same route can book available seats instantly and pay the driver directly at completion of the journey. No hidden commissions, no platform fees.
                </p>
              </mat-card-content>
            </mat-card>
          </div>
        </ng-container>

        <!-- MODULE 5: CONTACT US -->
        <ng-container *ngIf="type === 'contact'">
          <div class="contact-container slide-up">
            <div class="intro-card glass-panel">
              <mat-icon class="intro-icon text-primary">support_agent</mat-icon>
              <h4>Contact Customer Support</h4>
              <p class="intro-text">Have questions or facing an issue? Send us a message and we'll reply as soon as possible.</p>
            </div>

            <!-- Contact Form -->
            <div class="contact-form-card glass-panel" *ngIf="!contactSubmitted">
              <form #contactForm="ngForm" (ngSubmit)="submitContact(contactForm)" class="contact-form">
                <mat-form-field appearance="outline" class="form-field">
                  <mat-label>Your Name</mat-label>
                  <input matInput [(ngModel)]="contactName" name="name" required placeholder="e.g. Rahul Sharma" />
                  <mat-icon matPrefix class="form-icon">person</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline" class="form-field">
                  <mat-label>Email Address</mat-label>
                  <input matInput type="email" [(ngModel)]="contactEmail" name="email" required email placeholder="e.g. rahul@example.com" />
                  <mat-icon matPrefix class="form-icon">email</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline" class="form-field">
                  <mat-label>Subject</mat-label>
                  <input matInput [(ngModel)]="contactSubject" name="subject" required placeholder="e.g. Ride dispute, feedback" />
                  <mat-icon matPrefix class="form-icon">title</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline" class="form-field">
                  <mat-label>Message Details</mat-label>
                  <textarea matInput rows="4" [(ngModel)]="contactMessage" name="message" required placeholder="Describe your inquiry in detail..."></textarea>
                  <mat-icon matPrefix class="form-icon">notes</mat-icon>
                </mat-form-field>

                <button 
                  mat-flat-button 
                  color="primary" 
                  type="submit" 
                  class="submit-btn" 
                  [disabled]="contactForm.invalid || contactSending">
                  <mat-icon *ngIf="!contactSending">send</mat-icon>
                  <span class="spinner" *ngIf="contactSending"></span>
                  {{ contactSending ? 'Sending Inquiry...' : 'Submit Message' }}
                </button>
              </form>
            </div>

            <!-- Submission Success Template -->
            <div class="success-card glass-panel fade-in" *ngIf="contactSubmitted">
              <mat-icon class="success-icon text-secondary">check_circle</mat-icon>
              <h5>Message Sent Successfully!</h5>
              <p>Thank you for reaching out. We have logged your request under ticket #HP-{{ ticketId }} and will get back to you within 24 hours.</p>
              <button mat-stroked-button color="primary" (click)="resetContactForm()">Send Another Message</button>
            </div>

            <!-- Alternative support channels -->
            <mat-card class="support-channels-card glass-panel">
              <mat-card-header>
                <mat-card-title>Direct Support Channels</mat-card-title>
              </mat-card-header>
              <mat-card-content>
                <div class="channel-row">
                  <mat-icon class="text-primary">email</mat-icon>
                  <div class="channel-meta">
                    <strong>Support Email</strong>
                    <span>support&#64;highwaypool.com</span>
                  </div>
                </div>
                <div class="channel-row">
                  <mat-icon class="text-secondary">phone</mat-icon>
                  <div class="channel-meta">
                    <strong>Toll-Free Phone Support</strong>
                    <span>+91 1800-456-7890</span>
                  </div>
                </div>
                <div class="channel-row">
                  <mat-icon class="text-tertiary">schedule</mat-icon>
                  <div class="channel-meta">
                    <strong>Operational Hours</strong>
                    <span>Mon - Sat: 9:00 AM - 6:00 PM (IST)</span>
                  </div>
                </div>
              </mat-card-content>
            </mat-card>
          </div>
        </ng-container>

        <!-- MODULE 6: DONATE (SUPPORT HIGHWAYPOOL) -->
        <ng-container *ngIf="type === 'donate'">
          <div class="donate-container slide-up">
            <div class="donate-hero glass-panel">
              <mat-icon class="hero-icon text-danger animate-pulse">favorite</mat-icon>
              <h4>Support HighwayPool</h4>
              <p class="tagline">Help Us Maintain the Ride Sharing Platform</p>
            </div>

            <!-- Voluntary Donation Disclaimer -->
            <div class="disclaimer-banner glass-panel">
              <mat-icon class="disclaimer-icon text-secondary">info</mat-icon>
              <div class="disclaimer-content">
                <strong>Voluntary Support Disclaimer</strong>
                <p>
                  Donations are 100% voluntary contributions. Contributing does NOT unlock premium features, provide advertising exemptions, or grant special privileges/discounts. Every user receives the exact same tier of service.
                </p>
              </div>
            </div>

            <!-- Donation Selector -->
            <div class="donation-options-card glass-panel">
              <h5>Select Donation Amount</h5>
              
              <mat-button-toggle-group 
                name="donationAmount" 
                [(ngModel)]="selectedAmount" 
                (ngModelChange)="onAmountChange()" 
                class="amount-toggle-group">
                <mat-button-toggle [value]="51" class="amount-btn">₹51</mat-button-toggle>
                <mat-button-toggle [value]="101" class="amount-btn">₹101</mat-button-toggle>
                <mat-button-toggle [value]="501" class="amount-btn">₹501</mat-button-toggle>
                <mat-button-toggle [value]="'custom'" class="amount-btn">Custom</mat-button-toggle>
              </mat-button-toggle-group>

              <!-- Custom Amount Input Field -->
              <mat-form-field appearance="outline" *ngIf="selectedAmount === 'custom'" class="custom-amount-field fade-in">
                <mat-label>Enter Custom Amount</mat-label>
                <input matInput type="number" min="1" [(ngModel)]="customAmount" placeholder="e.g. 250" />
                <span matPrefix>₹&nbsp;</span>
              </mat-form-field>

              <button 
                mat-flat-button 
                color="primary" 
                class="donate-btn" 
                (click)="showPaymentMethod()"
                [disabled]="selectedAmount === 'custom' && (!customAmount || customAmount <= 0)">
                <mat-icon>favorite_border</mat-icon>
                Support with ₹{{ getFinalAmount() }}
              </button>
            </div>

            <!-- UPI Payment Details / QR Placeholder -->
            <div class="payment-method-card glass-panel fade-in" *ngIf="displayPayment">
              <header class="payment-header">
                <h5>Scan & Pay via UPI</h5>
                <p class="payment-sub">Send ₹{{ getFinalAmount() }} using any UPI App</p>
              </header>

              <div class="payment-body">
                <!-- QR Code Placeholder -->
                <div class="qr-code-wrapper">
                  <div class="qr-graphic">
                    <span class="material-icons-outlined qr-icon">qr_code_2</span>
                    <span class="qr-brand-label">HighwayPool UPI QR</span>
                  </div>
                </div>

                <!-- UPI Details & Copier -->
                <div class="upi-details">
                  <span class="upi-id-label">UPI ID</span>
                  <div class="upi-copy-row">
                    <code class="upi-string">highwaypool&#64;upi</code>
                    <button mat-icon-button (click)="copyUPI()" matTooltip="Copy UPI ID" aria-label="Copy UPI ID">
                      <mat-icon>content_copy</mat-icon>
                    </button>
                  </div>
                </div>

                <div class="payment-instructions">
                  <ol>
                    <li>Open your preferred UPI client (GPay, PhonePe, Paytm, BHIM).</li>
                    <li>Scan the QR code display or copy the UPI ID directly.</li>
                    <li>Verify the receiver details and complete the transaction.</li>
                  </ol>
                </div>

                <!-- I have paid check -->
                <div class="payment-actions">
                  <button mat-flat-button color="accent" class="verify-payment-btn" (click)="confirmDonation()">
                    <mat-icon>done</mat-icon>
                    I Have Paid
                  </button>
                </div>
              </div>
            </div>

            <!-- Heartwarming Success Modal -->
            <div class="success-card glass-panel fade-in" *ngIf="donationConfirmed">
              <mat-icon class="success-icon text-danger animate-pulse">volunteer_activism</mat-icon>
              <h5>Heartfelt Thank You!</h5>
              <p>
                We have registered your contribution of ₹{{ getFinalAmount() }}. Your support helps us cover cloud hosting and API mapping expenses, keeping the HighwayPool community open and cost-effective for highway travelers.
              </p>
              <button mat-flat-button color="primary" (click)="displayPayment = false; donationConfirmed = false; selectedAmount = 51;">
                Return to Settings
              </button>
            </div>
          </div>
        </ng-container>

      </main>
    </div>
  `,
  styles: [`
    .legal-detail-page {
      padding: 16px;
      padding-bottom: 100px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-height: 100vh;
      box-sizing: border-box;
      width: 100%;
    }

    .legal-header {
      position: sticky;
      top: 0;
      z-index: 100;
      height: 56px;
      display: flex;
      align-items: center;
      padding: 0 12px !important;
      gap: 8px;
      
      .back-btn {
        color: hsl(var(--text-secondary));
      }

      .page-title {
        font-size: 1.1rem;
        font-weight: 850;
        letter-spacing: -0.5px;
        margin: 0;
      }
    }

    .legal-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* Common Card Intro Layout */
    .intro-card {
      padding: 24px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;

      .intro-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
      }

      h4 {
        font-size: 1.15rem;
        font-weight: 850;
        margin: 0;
      }

      .last-updated {
        font-size: 0.72rem;
        color: hsl(var(--text-tertiary));
        text-transform: uppercase;
        letter-spacing: 0.5px;
        margin: 0;
      }

      .intro-text {
        font-size: 0.82rem;
        color: hsl(var(--text-secondary));
        line-height: 1.5;
        margin: 0;
        max-width: 320px;
      }
    }

    /* Colors and details */
    .text-primary { color: var(--color-primary); }
    .text-secondary { color: var(--color-secondary); }
    .text-danger { color: var(--color-danger); }
    .text-tertiary { color: hsl(var(--text-tertiary)); }

    /* Expansion Panel custom styles */
    .legal-accordion {
      display: flex;
      flex-direction: column;
      gap: 10px;
      
      mat-expansion-panel {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: var(--border-radius-sm) !important;
        box-shadow: var(--shadow-sm);
        
        .panel-icon {
          margin-right: 8px;
          font-size: 20px;
          width: 20px;
          height: 20px;
          vertical-align: middle;
        }

        mat-panel-title {
          font-family: var(--font-primary);
          font-weight: 750;
          font-size: 0.85rem;
          color: hsl(var(--text-primary));
          display: flex;
          align-items: center;
        }

        p {
          font-size: 0.8rem;
          color: hsl(var(--text-secondary));
          line-height: 1.5;
          margin: 0;
        }
      }
    }

    /* Privacy cards layout */
    .privacy-cards {
      display: flex;
      flex-direction: column;
      gap: 12px;

      .legal-card {
        background: var(--glass-bg);
        border: 1px solid var(--glass-border);
        border-radius: var(--border-radius-sm);
        box-shadow: var(--shadow-sm);
        padding: 16px;

        mat-card-title {
          font-size: 0.95rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          font-family: var(--font-primary);
        }

        .card-icon {
          font-size: 20px;
          width: 20px;
          height: 20px;
        }

        p {
          font-size: 0.8rem;
          color: hsl(var(--text-secondary));
          line-height: 1.5;
          margin-bottom: 10px;

          &:last-child {
            margin-bottom: 0;
          }
        }

        ul {
          padding-left: 20px;
          margin-bottom: 10px;
          display: flex;
          flex-direction: column;
          gap: 6px;

          li {
            font-size: 0.8rem;
            color: hsl(var(--text-secondary));
            line-height: 1.4;
          }
        }

        .email-link {
          color: var(--color-primary);
          font-weight: 600;
        }
      }
    }

    /* Guidelines item listing */
    .guidelines-list {
      display: flex;
      flex-direction: column;
      gap: 12px;

      .guideline-item {
        padding: 16px;
        display: flex;
        align-items: flex-start;
        gap: 14px;
        box-shadow: var(--shadow-sm);

        .guideline-badge {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: hsl(var(--bg-secondary));
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;

          mat-icon {
            font-size: 20px;
            width: 20px;
            height: 20px;
          }
        }

        .guideline-text {
          display: flex;
          flex-direction: column;
          gap: 4px;

          h5 {
            font-size: 0.88rem;
            font-weight: 800;
            color: hsl(var(--text-primary));
            margin: 0;
          }

          p {
            font-size: 0.78rem;
            color: hsl(var(--text-secondary));
            line-height: 1.45;
            margin: 0;
          }
        }
      }
    }

    /* About Screen styles */
    .about-hero {
      padding: 32px 20px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;

      .hero-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
      }

      h4 {
        font-size: 1.25rem;
        font-weight: 850;
        margin: 0;
      }

      .tagline {
        font-size: 0.82rem;
        color: hsl(var(--text-secondary));
        margin: 0;
      }
    }

    .about-card {
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      border-radius: var(--border-radius-sm);
      box-shadow: var(--shadow-sm);
      padding: 18px;

      mat-card-title {
        font-size: 0.95rem;
        font-weight: 800;
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;
        font-family: var(--font-primary);
      }

      .card-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }

      p {
        font-size: 0.8rem;
        color: hsl(var(--text-secondary));
        line-height: 1.5;
        margin-bottom: 12px;
      }

      .stats-list {
        list-style: none;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;

        li {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          font-size: 0.8rem;
          color: hsl(var(--text-secondary));
          line-height: 1.45;
          
          .stat-icon {
            font-size: 18px;
            width: 18px;
            height: 18px;
            color: var(--color-primary);
            flex-shrink: 0;
            margin-top: 2px;
          }
        }
      }
    }

    /* Contact form styling */
    .contact-form-card {
      padding: 20px;
      box-shadow: var(--shadow-sm);

      .contact-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .form-field {
        width: 100%;
        
        .form-icon {
          color: hsl(var(--text-tertiary));
          margin-right: 8px;
        }
      }

      .submit-btn {
        padding: 24px;
        border-radius: var(--border-radius-sm);
        font-weight: 750;
        font-size: 0.9rem;
      }
    }

    .success-card {
      padding: 32px 20px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      box-shadow: var(--shadow-md);

      .success-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
      }

      h5 {
        font-size: 1.05rem;
        font-weight: 850;
        margin: 0;
      }

      p {
        font-size: 0.82rem;
        color: hsl(var(--text-secondary));
        line-height: 1.5;
        margin: 0;
        max-width: 290px;
      }
    }

    .support-channels-card {
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      padding: 16px;
      box-shadow: var(--shadow-sm);

      mat-card-title {
        font-size: 0.9rem;
        font-weight: 800;
        margin-bottom: 14px;
        font-family: var(--font-primary);
      }

      .channel-row {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 10px 0;
        border-bottom: 1px solid hsl(var(--border-light));

        &:last-child {
          border-bottom: none;
        }

        mat-icon {
          font-size: 20px;
          width: 20px;
          height: 20px;
        }

        .channel-meta {
          display: flex;
          flex-direction: column;
          gap: 1px;

          strong {
            font-size: 0.82rem;
            color: hsl(var(--text-primary));
          }

          span {
            font-size: 0.76rem;
            color: hsl(var(--text-secondary));
          }
        }
      }
    }

    /* Donate styles */
    .donate-hero {
      padding: 24px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;

      .hero-icon {
        font-size: 44px;
        width: 44px;
        height: 44px;
      }

      h4 {
        font-size: 1.15rem;
        font-weight: 850;
        margin: 0;
      }

      .tagline {
        font-size: 0.8rem;
        color: hsl(var(--text-secondary));
        margin: 0;
      }
    }

    /* Voluntary Disclaimer */
    .disclaimer-banner {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px;
      border: 1px solid rgba(var(--color-primary-rgb), 0.15);
      background-color: rgba(var(--color-primary-rgb), 0.03);
      border-radius: var(--border-radius-sm);

      .disclaimer-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        margin-top: 2px;
      }

      .disclaimer-content {
        display: flex;
        flex-direction: column;
        gap: 3px;

        strong {
          font-size: 0.78rem;
          font-weight: 800;
          color: hsl(var(--text-primary));
        }

        p {
          font-size: 0.72rem;
          color: hsl(var(--text-secondary));
          line-height: 1.45;
          margin: 0;
        }
      }
    }

    .donation-options-card {
      padding: 20px;
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 14px;

      h5 {
        font-size: 0.88rem;
        font-weight: 800;
        margin: 0;
      }

      .amount-toggle-group {
        width: 100%;
        display: flex;
        border: 1px solid hsl(var(--border-light));
        border-radius: var(--border-radius-sm);
        overflow: hidden;
        background-color: hsl(var(--bg-secondary));

        .amount-btn {
          flex: 1;
          height: 42px;
          line-height: 42px;
          font-weight: 750;
          font-size: 0.85rem;
          text-align: center;
          border-right: 1px solid hsl(var(--border-light));
          border-left: none;

          &:last-child {
            border-right: none;
          }
        }
      }

      .custom-amount-field {
        width: 100%;
      }

      .donate-btn {
        padding: 22px;
        border-radius: var(--border-radius-sm);
        font-weight: 750;
        font-size: 0.88rem;
      }
    }

    /* UPI details card styling */
    .payment-method-card {
      padding: 20px;
      box-shadow: var(--shadow-md);
      display: flex;
      flex-direction: column;
      gap: 16px;

      .payment-header {
        text-align: center;
        display: flex;
        flex-direction: column;
        gap: 3px;
        border-bottom: 1px solid hsl(var(--border-light));
        padding-bottom: 12px;

        h5 { font-size: 0.95rem; font-weight: 850; margin: 0; }
        .payment-sub { font-size: 0.78rem; color: hsl(var(--text-secondary)); margin: 0; }
      }

      .payment-body {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
      }

      .qr-code-wrapper {
        background-color: white;
        padding: 12px;
        border-radius: var(--border-radius-sm);
        box-shadow: var(--shadow-sm);
        border: 1px solid hsl(var(--border-light));
      }

      .qr-graphic {
        width: 140px;
        height: 140px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
        border-radius: 4px;
        color: #1e252b;
        gap: 8px;

        .qr-icon {
          font-size: 56px;
          color: #1e252b;
        }

        .qr-brand-label {
          font-size: 0.58rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          opacity: 0.7;
        }
      }

      .upi-details {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 4px;
        align-items: center;
        
        .upi-id-label {
          font-size: 0.65rem;
          font-weight: 800;
          color: hsl(var(--text-tertiary));
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .upi-copy-row {
          display: flex;
          align-items: center;
          gap: 6px;
          background-color: hsl(var(--bg-secondary));
          border: 1px solid hsl(var(--border-light));
          border-radius: var(--border-radius-sm);
          padding: 4px 6px 4px 14px;
          
          .upi-string {
            font-size: 0.85rem;
            font-weight: 750;
            font-family: monospace;
            color: hsl(var(--text-primary));
          }
          
          button {
            color: var(--color-primary);
          }
        }
      }

      .payment-instructions {
        width: 100%;
        
        ol {
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;

          li {
            font-size: 0.75rem;
            color: hsl(var(--text-secondary));
            line-height: 1.4;
          }
        }
      }

      .payment-actions {
        width: 100%;
        display: flex;
        justify-content: center;
        
        .verify-payment-btn {
          width: 100%;
          padding: 20px;
          font-weight: 750;
          font-size: 0.85rem;
          border-radius: var(--border-radius-sm);
        }
      }
    }

    /* Spinner animation */
    .spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top-color: #ffffff;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .animate-pulse {
      animation: pulse 1.8s infinite ease-in-out;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.1); opacity: 0.9; }
    }
  `]
})
export class LegalDetailComponent implements OnInit {
  @ViewChild('contactForm') contactForm?: NgForm;
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private snackBar = inject(MatSnackBar);

  type: string | null = null;

  // Contact form state
  contactName = '';
  contactEmail = '';
  contactSubject = '';
  contactMessage = '';
  contactSending = false;
  contactSubmitted = false;
  ticketId = '';

  // Donation state
  selectedAmount: number | 'custom' = 51;
  customAmount: number | null = null;
  displayPayment = false;
  donationConfirmed = false;

  ngOnInit() {
    // Read route param dynamically
    this.route.paramMap.subscribe(params => {
      this.type = params.get('type');
      this.resetStates();
    });
  }

  resetStates() {
    this.contactSubmitted = false;
    this.contactSending = false;
    this.displayPayment = false;
    this.donationConfirmed = false;
  }

  getTitle(): string {
    switch (this.type) {
      case 'terms': return 'Terms & Conditions';
      case 'privacy': return 'Privacy Policy';
      case 'guidelines': return 'Community Guidelines';
      case 'about': return 'About HighwayPool';
      case 'contact': return 'Contact Us';
      case 'donate': return 'Support HighwayPool';
      default: return 'Legal & Community';
    }
  }

  goBack() {
    this.router.navigate(['/profile']);
  }

  submitContact(form: NgForm) {
    if (form.invalid) return;
    this.contactSending = true;

    // Simulate network submission delay
    setTimeout(() => {
      this.contactSending = false;
      this.contactSubmitted = true;
      this.ticketId = Math.floor(100000 + Math.random() * 900000).toString();
      this.snackBar.open('Inquiry submitted successfully!', 'Dismiss', {
        duration: 3000,
        panelClass: ['snackbar-success']
      });
    }, 1500);
  }

  resetContactForm() {
    this.contactForm?.resetForm();
    this.contactSubmitted = false;
    this.contactName = '';
    this.contactEmail = '';
    this.contactSubject = '';
    this.contactMessage = '';
  }

  // Donation module helpers
  onAmountChange() {
    this.displayPayment = false;
    this.donationConfirmed = false;
  }

  getFinalAmount(): number {
    if (this.selectedAmount === 'custom') {
      return this.customAmount || 0;
    }
    return this.selectedAmount;
  }

  showPaymentMethod() {
    this.displayPayment = true;
    this.donationConfirmed = false;
  }

  copyUPI() {
    navigator.clipboard.writeText('highwaypool@upi').then(() => {
      this.snackBar.open('UPI ID copied to clipboard!', 'Dismiss', {
        duration: 2000
      });
    }).catch(() => {
      this.snackBar.open('Failed to copy UPI ID.', 'Dismiss', {
        duration: 2000
      });
    });
  }

  confirmDonation() {
    // Keep donation module ready for future Razorpay integration without implementing online payments yet.
    // TODO: Integrate Razorpay SDK checkout flow here in production:
    // const options = {
    //   key: "YOUR_RAZORPAY_KEY_ID",
    //   amount: this.getFinalAmount() * 100, // Amount in paise
    //   currency: "INR",
    //   name: "HighwayPool Support",
    //   description: "Voluntary donation to support platform hosting",
    //   handler: function (response) { ... }
    // };
    // const rzp = new Razorpay(options);
    // rzp.open();

    this.displayPayment = false;
    this.donationConfirmed = true;
    this.snackBar.open('Thank you for supporting HighwayPool!', 'Dismiss', {
      duration: 4000
    });
  }
}
